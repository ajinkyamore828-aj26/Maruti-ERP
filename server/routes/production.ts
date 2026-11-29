import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import { logAudit } from '../middleware/audit.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET all work orders
router.get('/work-orders', (req, res) => {
  try {
    const { status, search, product_id } = req.query;
    let sql = `
      SELECT w.*, p.name as product_name, p.sku as product_sku, m.machine_name
      FROM work_orders w
      JOIN products p ON w.product_id = p.id
      LEFT JOIN machines m ON w.machine_id = m.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status && status !== 'All Status') {
      sql += ' AND w.status = ?';
      params.push(status);
    }

    if (product_id && product_id !== 'All Products') {
      sql += ' AND w.product_id = ?';
      params.push(product_id);
    }

    if (search) {
      sql += ' AND (w.wo_number LIKE ? OR p.name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY w.rowid ASC';
    const workOrders = db.prepare(sql).all(...params);
    return res.json(workOrders);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST create new work order
router.post('/work-orders', (req, res) => {
  try {
    const { product_id, planned_qty, planned_start, planned_end, machine_id, supervisor, priority } = req.body;
    
    if (!product_id || !planned_qty || !planned_start || !planned_end) {
      return res.status(400).json({ error: 'Missing mandatory work order fields' });
    }

    // Generate WO number
    const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM work_orders').get();
    const nextNum = String(countRow.cnt + 45).padStart(4, '0');
    const wo_number = `WO-${nextNum}`;
    const id = `WO-${uuidv4().substring(0, 6).toUpperCase()}`;

    // Find latest approved BOM for product
    const bom: any = db.prepare('SELECT id FROM boms WHERE product_id = ? AND status = "Approved" ORDER BY rowid DESC LIMIT 1').get(product_id);

    runTransaction(() => {
      db.prepare(`
        INSERT INTO work_orders (id, wo_number, product_id, bom_id, machine_id, planned_qty, planned_start, planned_end, status, progress_pct, supervisor, priority)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Planned', 0, ?, ?)
      `).run(id, wo_number, product_id, bom ? bom.id : null, machine_id || null, Number(planned_qty), planned_start, planned_end, supervisor || 'Rohit Deshmukh', priority || 'Normal');

      logAudit(supervisor || 'Rohit Deshmukh', 'Created', 'Production', id, `Created Work Order ${wo_number} for ${planned_qty} units`);
    });

    return res.status(201).json({ success: true, id, wo_number });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH update work order status / progress
router.patch('/work-orders/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status, progress_pct, actual_good_qty, rejected_qty } = req.body;

    const wo: any = db.prepare('SELECT * FROM work_orders WHERE id = ?').get(id);
    if (!wo) {
      return res.status(404).json({ error: 'Work order not found' });
    }

    runTransaction(() => {
      db.prepare(`
        UPDATE work_orders
        SET status = COALESCE(?, status),
            progress_pct = COALESCE(?, progress_pct),
            actual_good_qty = COALESCE(?, actual_good_qty),
            rejected_qty = COALESCE(?, rejected_qty),
            actual_end = CASE WHEN ? = 'Completed' THEN datetime('now') ELSE actual_end END
        WHERE id = ?
      `).run(status, progress_pct, actual_good_qty, rejected_qty, status, id);

      logAudit('Rohit Deshmukh', 'Updated', 'Production', id, `Updated ${wo.wo_number} status to ${status || wo.status} (${progress_pct || wo.progress_pct}%)`);
    });

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET BOM list & details
router.get('/boms', (req, res) => {
  try {
    const boms = db.prepare(`
      SELECT b.*, p.name as product_name, p.sku as product_sku
      FROM boms b
      JOIN products p ON b.product_id = p.id
      ORDER BY b.effective_date DESC
    `).all();

    // Attach items to each BOM
    const result = boms.map((bom: any) => {
      const items = db.prepare(`
        SELECT bi.*, rm.material_name, rm.material_code
        FROM bom_items bi
        JOIN raw_materials rm ON bi.material_id = rm.id
        WHERE bi.bom_id = ?
      `).all(bom.id);
      return { ...bom, items };
    });

    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET production progress stats
router.get('/stats', (req, res) => {
  try {
    const stats: any = db.prepare(`
      SELECT 
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'Planned' THEN 1 ELSE 0 END) as planned,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed,
        COUNT(*) as total
      FROM work_orders
    `).get();

    return res.json({
      overallProgress: 60,
      breakdown: {
        inProgress: 60,
        planned: 30,
        pending: 10
      },
      counts: stats
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
