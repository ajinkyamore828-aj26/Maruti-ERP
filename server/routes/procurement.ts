import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import { logAudit } from '../middleware/audit.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET all purchase orders
router.get('/purchase-orders', (req, res) => {
  try {
    const { status, supplier_id, search } = req.query;
    let sql = `
      SELECT po.*, s.name as supplier_name,
             (SELECT rm.material_name FROM purchase_order_items poi JOIN raw_materials rm ON poi.material_id = rm.id WHERE poi.po_id = po.id LIMIT 1) as material_name
      FROM purchase_orders po
      JOIN suppliers s ON po.supplier_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status && status !== 'All Status') {
      sql += ' AND po.status = ?';
      params.push(status);
    }

    if (supplier_id && supplier_id !== 'All Suppliers') {
      sql += ' AND po.supplier_id = ?';
      params.push(supplier_id);
    }

    if (search) {
      sql += ' AND (po.po_number LIKE ? OR s.name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY po.rowid ASC';
    const orders = db.prepare(sql).all(...params);
    return res.json(orders);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST create purchase order
router.post('/purchase-orders', (req, res) => {
  try {
    const { supplier_id, material_id, ordered_qty, unit_price } = req.body;
    
    if (!supplier_id || !material_id || !ordered_qty || !unit_price) {
      return res.status(400).json({ error: 'Missing mandatory purchase order parameters' });
    }

    const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM purchase_orders').get();
    const po_number = `PO-10${String(countRow.cnt + 24).padStart(2, '0')}`;
    const id = `PO-${uuidv4().substring(0, 6).toUpperCase()}`;

    const total = Number(ordered_qty) * Number(unit_price);
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const expected = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    runTransaction(() => {
      // 1. PO header
      db.prepare(`
        INSERT INTO purchase_orders (id, po_number, supplier_id, order_date, expected_date, total_amount, status, created_by)
        VALUES (?, ?, ?, ?, ?, ?, 'Pending', 'Sanjay Koli')
      `).run(id, po_number, supplier_id, today, expected, total);

      // 2. PO item
      db.prepare(`
        INSERT INTO purchase_order_items (id, po_id, material_id, ordered_qty, received_qty, unit_price, total_price)
        VALUES (?, ?, ?, ?, 0, ?, ?)
      `).run(`POI-${uuidv4().substring(0, 6)}`, id, material_id, Number(ordered_qty), Number(unit_price), total);

      logAudit('Sanjay Koli', 'Created', 'Purchase Order', id, `Generated Purchase Order ${po_number} for ₹ ${total.toLocaleString('en-IN')}`);
    });

    return res.status(201).json({ success: true, id, po_number });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST goods receipt against PO (Transactionally updates material stock and creates lot)
router.post('/purchase-orders/:id/receive', (req, res) => {
  try {
    const { id } = req.params;
    const po: any = db.prepare('SELECT * FROM purchase_orders WHERE id = ?').get(id);
    if (!po) return res.status(404).json({ error: 'Purchase order not found' });

    const poItem: any = db.prepare('SELECT * FROM purchase_order_items WHERE po_id = ? LIMIT 1').get(id);
    if (!poItem) return res.status(400).json({ error: 'No items found in purchase order' });

    const material: any = db.prepare('SELECT * FROM raw_materials WHERE id = ?').get(poItem.material_id);
    const supplier: any = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(po.supplier_id);

    const receivedQty = poItem.ordered_qty;
    const newStock = material.current_stock + receivedQty;
    const newStatus = newStock <= material.min_stock ? 'Low Stock' : (newStock <= material.reorder_level ? 'Reorder' : 'OK');

    const lotNo = `LOT-${material.material_code}-${Date.now().toString().slice(-4)}`;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    runTransaction(() => {
      // 1. Mark PO Received
      db.prepare('UPDATE purchase_orders SET status = "Received" WHERE id = ?').run(id);
      db.prepare('UPDATE purchase_order_items SET received_qty = ? WHERE id = ?').run(receivedQty, poItem.id);

      // 2. Update material stock
      db.prepare('UPDATE raw_materials SET current_stock = ?, status = ? WHERE id = ?').run(newStock, newStatus, material.id);

      // 3. Create Material Lot for traceability
      db.prepare(`
        INSERT INTO material_lots (id, lot_number, material_id, supplier_id, po_id, initial_qty, remaining_qty, unit, received_date, inspection_status, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Passed', 'Inward consignment accepted')
      `).run(`LOT-${uuidv4().substring(0, 6)}`, lotNo, material.id, supplier.id, id, receivedQty, receivedQty, material.unit, today);

      // 4. Add stock movement ledger entry
      db.prepare(`
        INSERT INTO stock_movements (id, date, material_id, type, quantity, unit, reference, source_location, target_location, performed_by, notes, balance_after)
        VALUES (?, ?, ?, 'Purchase Receipt', ?, ?, ?, ?, ?, 'Sanjay Koli', 'Inward goods receipt against PO', ?)
      `).run(`MOV-${uuidv4().substring(0, 6)}`, today, material.id, receivedQty, material.unit, po.po_number, supplier.name, material.warehouse_location, newStock);

      logAudit('Sanjay Koli', 'Updated', 'Purchase Order', id, `Received ${receivedQty} ${material.unit} under ${po.po_number}`);
    });

    return res.json({ success: true, lotNo, newStock });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET suppliers directory
router.get('/suppliers', (req, res) => {
  try {
    const suppliers = db.prepare('SELECT * FROM suppliers ORDER BY name ASC').all();
    return res.json(suppliers);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST add supplier
router.post('/suppliers', (req, res) => {
  try {
    const { name, contact_person, phone, email, gstin, city, state, payment_terms } = req.body;
    if (!name || !contact_person) {
      return res.status(400).json({ error: 'Missing name or contact person' });
    }

    const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM suppliers').get();
    const code = `SUP-0${countRow.cnt + 6}`;
    const id = `SUP-${uuidv4().substring(0, 6).toUpperCase()}`;

    runTransaction(() => {
      db.prepare(`
        INSERT INTO suppliers (id, code, name, contact_person, phone, email, gstin, city, state, payment_terms)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, code, name, contact_person, phone || '', email || '', gstin || '', city || 'Kolhapur', state || 'Maharashtra', payment_terms || '30 Days Net');

      logAudit('Krishnat Patil', 'Created', 'Supplier', id, `Added supplier ${code} (${name})`);
    });

    return res.status(201).json({ success: true, id, code });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET supplier invoices
router.get('/invoices', (req, res) => {
  try {
    const invoices = db.prepare(`
      SELECT si.*, s.name as supplier_name
      FROM supplier_invoices si
      JOIN suppliers s ON si.supplier_id = s.id
      ORDER BY si.rowid ASC
    `).all();
    return res.json(invoices);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
