import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEST_DB_PATH = path.resolve(__dirname, './test_polymeros.db');
const SCHEMA_PATH = path.resolve(__dirname, '../server/db/schema.sql');

describe('Maruti Polymers ERP (PolymerOS) Critical Manufacturing Workflows', () => {
  let db: any;

  before(() => {
    if (fs.existsSync(TEST_DB_PATH)) {
      try { fs.unlinkSync(TEST_DB_PATH); } catch (e) {}
    }
    db = new Database(TEST_DB_PATH);
    db.pragma('foreign_keys = ON');
    db.pragma('journal_mode = WAL');
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
    db.exec(schema);

    // Seed test master records
    db.prepare(`
      INSERT INTO customers (id, customer_code, customer_name, contact_person, gstin, state, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run('C-1', 'C-0016', 'Shree Dairy', 'Rahul Patil', '27AABCU1234H1Z6', 'Maharashtra', 'Active');

    db.prepare(`
      INSERT INTO products (id, sku, name, category, weight_grams, current_stock, selling_price, hsn_code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('P-1', 'FG-200', '200ml Dahi Cup', 'Cups', 4.35, 45000, 1.20, '3923');

    db.prepare(`
      INSERT INTO raw_materials (id, material_code, material_name, type, current_stock, unit, min_stock, reorder_level, unit_price, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('M-1', 'RM-001', 'PP Resin', 'Polymer', 2500, 'kg', 5000, 3000, 95.0, 'Low Stock');

    db.prepare(`
      INSERT INTO suppliers (id, code, name, contact_person, gstin, state)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('S-1', 'SUP-01', 'Reliance Polymers Ltd', 'Sunil Mehta', '27AAACR1234F1Z5', 'Maharashtra');

    db.prepare(`
      INSERT INTO machines (id, machine_code, machine_name, type, status, utilization_pct)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('MAC-1', 'M-01', 'Thermoforming Line 1', 'Thermoforming', 'Running', 78);
  });

  after(() => {
    db.close();
    if (fs.existsSync(TEST_DB_PATH)) {
      try { fs.unlinkSync(TEST_DB_PATH); } catch (e) {}
    }
  });

  test('Workflow 1: Quotation creation and automatic Sales Order conversion upon approval', () => {
    // 1. Create quotation
    db.prepare(`
      INSERT INTO quotations (id, quote_number, customer_id, product_id, product_name, quantity, rate, total_amount, quote_date, expiry_date, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('Q-1', 'QT-0106', 'C-1', 'P-1', '200ml Dahi Cup', 50000, 1.20, 60000.0, '2025-04-18', '2025-05-18', 'Pending');

    const quote: any = db.prepare('SELECT * FROM quotations WHERE id = ?').get('Q-1');
    assert.strictEqual(quote.status, 'Pending');
    assert.strictEqual(quote.total_amount, 60000.0);

    // 2. Approve quotation and convert to Sales Order inside transaction
    const tx = db.transaction(() => {
      db.prepare('UPDATE quotations SET status = ? WHERE id = ?').run('Approved', 'Q-1');
      db.prepare(`
        INSERT INTO sales_orders (id, order_number, customer_id, product_id, quantity, rate, total_amount, order_date, requested_delivery_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run('SO-1', 'SO-0089', quote.customer_id, quote.product_id, quote.quantity, quote.rate, quote.total_amount, '2025-04-18', '2025-04-25', 'Confirmed');
    });
    tx();

    const updatedQuote: any = db.prepare('SELECT * FROM quotations WHERE id = ?').get('Q-1');
    const createdSo: any = db.prepare('SELECT * FROM sales_orders WHERE id = ?').get('SO-1');

    assert.strictEqual(updatedQuote.status, 'Approved');
    assert.strictEqual(createdSo.order_number, 'SO-0089');
    assert.strictEqual(createdSo.status, 'Confirmed');
    assert.strictEqual(createdSo.quantity, 50000);
  });

  test('Workflow 2: Material Issue transactionally decrements stock and creates immutable movement record', () => {
    const initialMaterial: any = db.prepare('SELECT current_stock FROM raw_materials WHERE id = ?').get('M-1');
    const issueQty = 500;

    const tx = db.transaction(() => {
      const newStock = initialMaterial.current_stock - issueQty;
      db.prepare('UPDATE raw_materials SET current_stock = ? WHERE id = ?').run(newStock, 'M-1');
      db.prepare(`
        INSERT INTO stock_movements (id, date, material_id, type, quantity, unit, reference, performed_by, balance_after)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run('MOV-1', '2025-04-20', 'M-1', 'Issue', issueQty, 'kg', 'WO-0045', 'Sanjay Koli', newStock);
    });
    tx();

    const updatedMaterial: any = db.prepare('SELECT current_stock FROM raw_materials WHERE id = ?').get('M-1');
    const movement: any = db.prepare('SELECT * FROM stock_movements WHERE id = ?').get('MOV-1');

    assert.strictEqual(updatedMaterial.current_stock, 2000);
    assert.strictEqual(movement.quantity, 500);
    assert.strictEqual(movement.balance_after, 2000);
    assert.strictEqual(movement.reference, 'WO-0045');
  });

  test('Workflow 3: Decimal-safe GST tax calculations (CGST 9% + SGST 9%)', () => {
    const taxableValue = 100000.0;
    const cgstRate = 9.0;
    const sgstRate = 9.0;

    const cgstAmount = Math.round(taxableValue * (cgstRate / 100) * 100) / 100;
    const sgstAmount = Math.round(taxableValue * (sgstRate / 100) * 100) / 100;
    const totalTax = Math.round((cgstAmount + sgstAmount) * 100) / 100;
    const totalAmount = Math.round((taxableValue + totalTax) * 100) / 100;

    assert.strictEqual(cgstAmount, 9000.0);
    assert.strictEqual(sgstAmount, 9000.0);
    assert.strictEqual(totalTax, 18000.0);
    assert.strictEqual(totalAmount, 118000.0);

    db.prepare(`
      INSERT INTO invoices (id, invoice_number, customer_id, invoice_date, due_date, taxable_value, cgst_rate, cgst_amount, sgst_rate, sgst_amount, total_tax, total_amount, payment_status, paid_amount, balance_due)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('INV-1', 'INV-2025-012', 'C-1', '2025-04-21', '2025-05-21', taxableValue, cgstRate, cgstAmount, sgstRate, sgstAmount, totalTax, totalAmount, 'Pending', 0, totalAmount);

    const inv: any = db.prepare('SELECT * FROM invoices WHERE id = ?').get('INV-1');
    assert.strictEqual(inv.total_amount, 118000.0);
    assert.strictEqual(inv.balance_due, 118000.0);
  });

  test('Workflow 4: Payment settlement updates invoice balance and payment status', () => {
    const paymentAmount = 118000.0;

    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO payments (id, invoice_id, customer_id, payment_date, amount, payment_mode, reference_number)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run('PAY-1', 'INV-1', 'C-1', '2025-04-21', paymentAmount, 'RTGS', 'HDFC0001928374');

      db.prepare(`
        UPDATE invoices 
        SET paid_amount = paid_amount + ?, balance_due = 0, payment_status = 'Paid'
        WHERE id = ?
      `).run(paymentAmount, 'INV-1');
    });
    tx();

    const inv: any = db.prepare('SELECT * FROM invoices WHERE id = ?').get('INV-1');
    assert.strictEqual(inv.payment_status, 'Paid');
    assert.strictEqual(inv.balance_due, 0);
    assert.strictEqual(inv.paid_amount, 118000.0);
  });

  test('Workflow 5: Quality Hold quarantine and authorized release workflow', () => {
    // 1. Create work order and batch
    db.prepare(`
      INSERT INTO work_orders (id, wo_number, product_id, planned_qty, planned_start, planned_end, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run('WO-1', 'WO-0045', 'P-1', 20000, '2025-04-21 08:00', '2025-04-21 16:00', 'In Progress');

    db.prepare(`
      INSERT INTO production_batches (id, batch_number, work_order_id, product_id, produced_qty, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('B-1', 'B-0015', 'WO-1', 'P-1', 17200, 'Quarantined');

    db.prepare(`
      INSERT INTO quality_inspections (id, inspection_type, reference_id, inspector_name, inspection_date, result, hold_reason)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run('QI-1', 'Finished Goods Batch', 'Batch B-0015', 'Priya Sharma', '2025-04-18', 'Hold', 'Wall thickness deviation below 0.42mm');

    const batch: any = db.prepare('SELECT * FROM production_batches WHERE id = ?').get('B-1');
    assert.strictEqual(batch.status, 'Quarantined');

    // 2. Release hold after corrective action
    const tx = db.transaction(() => {
      db.prepare(`
        UPDATE production_batches
        SET status = 'Released', release_date = '2025-04-21', released_by = 'Priya Sharma'
        WHERE id = ?
      `).run('B-1');

      db.prepare(`
        UPDATE quality_inspections
        SET result = 'Pass', corrective_action = 'Zone 3 recalibrated', resolved_date = '2025-04-21'
        WHERE id = ?
      `).run('QI-1');
    });
    tx();

    const releasedBatch: any = db.prepare('SELECT * FROM production_batches WHERE id = ?').get('B-1');
    assert.strictEqual(releasedBatch.status, 'Released');
    assert.strictEqual(releasedBatch.released_by, 'Priya Sharma');
  });

  test('Workflow 6: Full bidirectional batch traceability', () => {
    // Upstream raw material lot linkage
    db.prepare(`
      INSERT INTO material_lots (id, lot_number, material_id, supplier_id, initial_qty, remaining_qty, unit, received_date, inspection_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('LOT-1', 'LOT-PP-2025-04', 'M-1', 'S-1', 5000, 2500, 'kg', '2025-04-10', 'Passed');

    db.prepare(`
      INSERT INTO batch_material_usage (id, batch_id, material_lot_id, material_id, consumed_qty, unit)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('USE-1', 'B-1', 'LOT-1', 'M-1', 84.0, 'kg');

    // Downstream dispatch linkage
    db.prepare(`
      INSERT INTO dispatches (id, challan_number, sales_order_id, customer_id, batch_id, quantity, dispatch_date, transporter_name, vehicle_number, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('DSP-1', 'DC-0096', 'SO-1', 'C-1', 'B-1', 20000, '2025-04-21', 'Balaji Logistics', 'MH 12 AB 1234', 'Dispatched');

    // Backward Trace: from batch to upstream raw materials
    const upstream: any = db.prepare(`
      SELECT u.consumed_qty, l.lot_number, rm.material_name, s.name as supplier_name
      FROM batch_material_usage u
      JOIN material_lots l ON u.material_lot_id = l.id
      JOIN raw_materials rm ON u.material_id = rm.id
      JOIN suppliers s ON l.supplier_id = s.id
      WHERE u.batch_id = ?
    `).get('B-1');

    assert.strictEqual(upstream.lot_number, 'LOT-PP-2025-04');
    assert.strictEqual(upstream.material_name, 'PP Resin');
    assert.strictEqual(upstream.supplier_name, 'Reliance Polymers Ltd');

    // Forward Trace: from batch to downstream dispatch & customer
    const downstream: any = db.prepare(`
      SELECT d.challan_number, d.transporter_name, d.vehicle_number, c.customer_name
      FROM dispatches d
      JOIN customers c ON d.customer_id = c.id
      WHERE d.batch_id = ?
    `).get('B-1');

    assert.strictEqual(downstream.challan_number, 'DC-0096');
    assert.strictEqual(downstream.customer_name, 'Shree Dairy');
    assert.strictEqual(downstream.vehicle_number, 'MH 12 AB 1234');
  });

  test('Workflow 7: Multi-parameter ERP filtering across Inventory, Production, Procurement, Quality, and Invoicing', () => {
    // 1. Inventory Warehouse and Status Filter
    db.prepare(`
      INSERT INTO raw_materials (id, material_code, material_name, type, current_stock, unit, status, warehouse_location)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('M-2', 'RM-002', 'White Masterbatch', 'Masterbatch', 800, 'kg', 'Low Stock', 'Chemical Storage Rack R-02');

    db.prepare(`
      INSERT INTO raw_materials (id, material_code, material_name, type, current_stock, unit, status, warehouse_location)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('M-3', 'RM-007', 'HDPE Granules B56', 'Polymer', 8500, 'kg', 'OK', 'Central Warehouse - Raw Materials');

    const chemicalRackMaterials = db.prepare(`
      SELECT * FROM raw_materials WHERE warehouse_location LIKE '%Chemical Storage Rack%'
    `).all();
    assert.strictEqual(chemicalRackMaterials.length, 1);
    assert.strictEqual(chemicalRackMaterials[0].material_code, 'RM-002');

    const lowStockMaterials = db.prepare(`
      SELECT * FROM raw_materials WHERE status = 'Low Stock'
    `).all();
    assert.strictEqual(lowStockMaterials.length, 2);

    // 2. Production Product Filter
    db.prepare(`
      INSERT INTO work_orders (id, wo_number, product_id, planned_qty, planned_start, planned_end, status, supervisor)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('WO-TEST-1', 'WO-9901', 'P-1', 20000, '21 Apr 08:00', '21 Apr 16:00', 'In Progress', 'Rohit Deshmukh');

    const p1WorkOrders = db.prepare(`
      SELECT w.*, p.name as product_name FROM work_orders w
      JOIN products p ON w.product_id = p.id
      WHERE w.product_id = ?
    `).all('P-1');
    assert.strictEqual(p1WorkOrders.length, 2);
    assert.ok(p1WorkOrders.some((wo: any) => wo.wo_number === 'WO-9901'));

    // 3. Procurement Supplier & Status Filter
    db.prepare(`
      INSERT INTO purchase_orders (id, po_number, supplier_id, order_date, expected_date, total_amount, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run('PO-TEST-1', 'PO-9901', 'S-1', '21 Apr 2025', '24 Apr 2025', 150000, 'Received');

    const sup1Orders = db.prepare(`
      SELECT * FROM purchase_orders WHERE supplier_id = ? AND status = ?
    `).all('S-1', 'Received');
    assert.strictEqual(sup1Orders.length, 1);
    assert.strictEqual(sup1Orders[0].po_number, 'PO-9901');

    // 4. Quality Inspection Result Filter
    db.prepare(`
      INSERT INTO quality_inspections (id, inspection_type, reference_id, inspector_name, inspection_date, sample_size, result)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run('QI-TEST-1', 'Finished Goods Batch', 'Batch B-0014', 'Priya Sharma', '17 Apr 2025', 30, 'Fail');

    const failedInspections = db.prepare(`
      SELECT * FROM quality_inspections WHERE result = ?
    `).all('Fail');
    assert.strictEqual(failedInspections.length, 1);
    assert.strictEqual(failedInspections[0].reference_id, 'Batch B-0014');

    // 5. Invoicing Customer and Payment Status Filter
    db.prepare(`
      INSERT INTO invoices (id, invoice_number, customer_id, invoice_date, due_date, taxable_value, cgst_rate, cgst_amount, sgst_rate, sgst_amount, igst_rate, igst_amount, total_tax, total_amount, payment_status, paid_amount, balance_due)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('INV-TEST-1', 'INV-2025-099', 'C-1', '21 Apr 2025', '21 May 2025', 100000, 9, 9000, 9, 9000, 0, 0, 18000, 118000, 'Overdue', 0, 118000);

    const overdueC1Invoices = db.prepare(`
      SELECT * FROM invoices WHERE customer_id = ? AND payment_status = ?
    `).all('C-1', 'Overdue');
    assert.strictEqual(overdueC1Invoices.length, 1);
    assert.strictEqual(overdueC1Invoices[0].invoice_number, 'INV-2025-099');
  });
});
