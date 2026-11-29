import { Router } from 'express';
import { db } from '../db/connection.js';

const router = Router();

// GET bidirectional batch traceability
router.get('/batch/:batchNo', (req, res) => {
  try {
    const { batchNo } = req.params;

    const batch: any = db.prepare(`
      SELECT b.*, p.name as product_name, p.sku as product_sku, p.weight_grams,
             w.wo_number, w.supervisor,
             m.machine_code, m.machine_name, m.type as machine_type
      FROM production_batches b
      JOIN products p ON b.product_id = p.id
      JOIN work_orders w ON b.work_order_id = w.id
      LEFT JOIN machines m ON b.machine_id = m.id
      WHERE b.batch_number = ?
    `).get(batchNo);

    if (!batch) {
      return res.status(404).json({ error: `Batch '${batchNo}' not found in production registry` });
    }

    // 1. Upstream Raw Material Lots
    const inputLots = db.prepare(`
      SELECT u.consumed_qty, u.unit as consumed_unit,
             l.lot_number, l.received_date, l.inspection_status,
             rm.material_code, rm.material_name,
             s.name as supplier_name, po.po_number
      FROM batch_material_usage u
      JOIN raw_materials rm ON u.material_id = rm.id
      LEFT JOIN material_lots l ON u.material_lot_id = l.id
      LEFT JOIN suppliers s ON l.supplier_id = s.id
      LEFT JOIN purchase_orders po ON l.po_id = po.id
      WHERE u.batch_id = ?
    `).all(batch.id);

    // 2. Quality Inspections
    const inspections = db.prepare(`
      SELECT *
      FROM quality_inspections
      WHERE reference_id = ? OR reference_id = ?
    `).all(batch.batch_number, `Batch ${batch.batch_number}`);

    // 3. Downstream Dispatches & Orders
    const dispatches = db.prepare(`
      SELECT d.*, c.customer_name, c.city as customer_city, so.order_number, so.quantity as order_qty
      FROM dispatches d
      JOIN customers c ON d.customer_id = c.id
      JOIN sales_orders so ON d.sales_order_id = so.id
      WHERE d.batch_id = ?
    `).all(batch.id);

    // 4. Downstream Invoices
    let invoices: any[] = [];
    if (dispatches.length > 0) {
      const dispatchIds = dispatches.map((d: any) => `'${d.id}'`).join(',');
      invoices = db.prepare(`
        SELECT *
        FROM invoices
        WHERE dispatch_id IN (${dispatchIds})
      `).all();
    }

    return res.json({
      batch: {
        id: batch.id,
        batch_number: batch.batch_number,
        product_name: batch.product_name,
        product_sku: batch.product_sku,
        weight_grams: batch.weight_grams,
        produced_qty: batch.produced_qty,
        scrap_qty: batch.scrap_qty,
        status: batch.status,
        prod_date: batch.start_time ? batch.start_time.split(' ')[0] : '18 Apr 2025',
        release_date: batch.release_date,
        released_by: batch.released_by,
        work_order: {
          wo_number: batch.wo_number,
          supervisor: batch.supervisor
        },
        machine: {
          code: batch.machine_code,
          name: batch.machine_name,
          type: batch.machine_type
        }
      },
      upstream: {
        rawMaterialLots: inputLots
      },
      quality: inspections,
      downstream: {
        dispatches,
        invoices
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET all batches
router.get('/batches', (req, res) => {
  try {
    const batches = db.prepare(`
      SELECT b.*, p.name as product_name, w.wo_number
      FROM production_batches b
      JOIN products p ON b.product_id = p.id
      JOIN work_orders w ON b.work_order_id = w.id
      ORDER BY b.rowid DESC
    `).all();
    return res.json(batches);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
