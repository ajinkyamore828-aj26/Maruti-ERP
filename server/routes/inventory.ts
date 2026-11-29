import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import { logAudit } from '../middleware/audit.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET all raw materials
router.get('/materials', (req, res) => {
  try {
    const { search, warehouse, status } = req.query;
    let sql = 'SELECT * FROM raw_materials WHERE 1=1';
    const params: any[] = [];

    if (search) {
      sql += ' AND (material_code LIKE ? OR material_name LIKE ? OR type LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (status && status !== 'All Status') {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (warehouse && warehouse !== 'All Warehouses') {
      const cleanWh = String(warehouse).replace(' - Raw Materials', '').trim();
      sql += ' AND warehouse_location LIKE ?';
      params.push(`%${cleanWh}%`);
    }

    sql += ' ORDER BY material_code ASC';
    const materials = db.prepare(sql).all(...params);
    return res.json(materials);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST add new raw material
router.post('/materials', (req, res) => {
  try {
    const { material_code, material_name, type, current_stock, unit, min_stock, reorder_level, unit_price, warehouse_location } = req.body;
    
    if (!material_code || !material_name || !type || !unit) {
      return res.status(400).json({ error: 'Missing mandatory material details' });
    }

    const stock = Number(current_stock) || 0;
    const reorder = Number(reorder_level) || 0;
    const status = stock <= reorder ? (stock <= (Number(min_stock) || 0) ? 'Low Stock' : 'Reorder') : 'OK';

    const id = `MAT-${uuidv4().substring(0, 6).toUpperCase()}`;

    runTransaction(() => {
      db.prepare(`
        INSERT INTO raw_materials (id, material_code, material_name, type, current_stock, unit, min_stock, reorder_level, unit_price, warehouse_location, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, material_code, material_name, type, stock, unit, Number(min_stock) || 0, reorder, Number(unit_price) || 0, warehouse_location || 'Central Warehouse', status);

      // Log initial movement if stock > 0
      if (stock > 0) {
        db.prepare(`
          INSERT INTO stock_movements (id, date, material_id, type, quantity, unit, reference, source_location, target_location, performed_by, notes, balance_after)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          `MOV-${uuidv4().substring(0, 6)}`,
          new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          id,
          'Adjustment',
          stock,
          unit,
          'INIT-STOCK',
          'Supplier / Opening',
          warehouse_location || 'Central Warehouse',
          'System Admin',
          'Initial opening stock',
          stock
        );
      }

      logAudit('Krishnat Patil', 'Created', 'Raw Material', id, `Added material ${material_code} (${material_name})`);
    });

    return res.status(201).json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET finished goods
router.get('/finished-goods', (req, res) => {
  try {
    const products = db.prepare('SELECT * FROM products ORDER BY sku ASC').all();
    return res.json(products);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET stock movements ledger
router.get('/movements', (req, res) => {
  try {
    const { warehouse, search } = req.query;
    let sql = `
      SELECT m.id, m.date, m.type, m.quantity, m.unit, m.reference, m.performed_by, m.balance_after,
             m.source_location, m.target_location,
             r.material_code, r.material_name, r.warehouse_location
      FROM stock_movements m
      JOIN raw_materials r ON m.material_id = r.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (warehouse && warehouse !== 'All Warehouses') {
      const cleanWh = String(warehouse).replace(' - Raw Materials', '').trim();
      sql += ' AND (r.warehouse_location LIKE ? OR m.source_location LIKE ? OR m.target_location LIKE ?)';
      params.push(`%${cleanWh}%`, `%${cleanWh}%`, `%${cleanWh}%`);
    }

    if (search) {
      sql += ' AND (r.material_code LIKE ? OR r.material_name LIKE ? OR m.reference LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY m.rowid DESC LIMIT 100';
    const movements = db.prepare(sql).all(...params);
    return res.json(movements);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST record new stock movement (Receipt, Issue, Transfer, Adjustment)
router.post('/movements', (req, res) => {
  try {
    const { material_id, type, quantity, unit, reference, notes, performed_by } = req.body;
    const qty = Number(quantity);

    if (!material_id || !type || !qty || qty <= 0) {
      return res.status(400).json({ error: 'Valid material, type, and positive quantity are required' });
    }

    const material: any = db.prepare('SELECT * FROM raw_materials WHERE id = ?').get(material_id);
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    let newBalance = material.current_stock;
    if (type === 'Purchase Receipt' || type === 'Finished Goods Receipt' || type === 'Adjustment') {
      newBalance += qty;
    } else if (type === 'Issue') {
      if (material.current_stock < qty) {
        return res.status(400).json({ error: `Insufficient stock. On hand: ${material.current_stock} ${material.unit}, requested: ${qty} ${material.unit}` });
      }
      newBalance -= qty;
    }

    // Determine status
    let status = 'OK';
    if (newBalance <= material.min_stock) {
      status = 'Low Stock';
    } else if (newBalance <= material.reorder_level) {
      status = 'Reorder';
    }

    const movId = `MOV-${uuidv4().substring(0, 6).toUpperCase()}`;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    runTransaction(() => {
      // 1. Update raw material balance
      db.prepare(`
        UPDATE raw_materials 
        SET current_stock = ?, status = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(newBalance, status, material_id);

      // 2. Insert movement ledger entry
      db.prepare(`
        INSERT INTO stock_movements (id, date, material_id, type, quantity, unit, reference, performed_by, notes, balance_after)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(movId, today, material_id, type, qty, unit || material.unit, reference || 'MANUAL-ADJ', performed_by || 'Sanjay Koli', notes || '', newBalance);

      logAudit(performed_by || 'Sanjay Koli', 'Updated', 'Inventory', material_id, `${type} of ${qty} ${material.unit} against ${reference || 'Manual'}`);
    });

    return res.json({ success: true, newBalance, status });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
