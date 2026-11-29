import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import { logAudit } from '../middleware/audit.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET all sales orders for fulfillment
router.get('/orders', (req, res) => {
  try {
    const { status, customer_id, search } = req.query;
    let sql = `
      SELECT so.*, c.customer_name, c.customer_code, p.name as product_name, p.sku as product_sku
      FROM sales_orders so
      JOIN customers c ON so.customer_id = c.id
      JOIN products p ON so.product_id = p.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status && status !== 'All Status') {
      sql += ' AND so.status = ?';
      params.push(status);
    }

    if (customer_id && customer_id !== 'All Customers') {
      sql += ' AND so.customer_id = ?';
      params.push(customer_id);
    }

    if (search) {
      sql += ' AND (so.order_number LIKE ? OR c.customer_name LIKE ? OR p.name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY so.rowid ASC';
    const orders = db.prepare(sql).all(...params);
    return res.json(orders);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST create new shipment / delivery challan
router.post('/dispatches', (req, res) => {
  try {
    const { sales_order_id, batch_id, quantity, transporter_name, vehicle_number, eway_bill_number, driver_phone } = req.body;
    
    if (!sales_order_id || !quantity) {
      return res.status(400).json({ error: 'Sales order and quantity are required' });
    }

    const order: any = db.prepare('SELECT * FROM sales_orders WHERE id = ?').get(sales_order_id);
    if (!order) return res.status(404).json({ error: 'Sales order not found' });

    const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM dispatches').get();
    const challan_number = `DC-00${String(countRow.cnt + 97).padStart(2, '0')}`;
    const id = `DSP-${uuidv4().substring(0, 6).toUpperCase()}`;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    runTransaction(() => {
      // 1. Create dispatch record
      db.prepare(`
        INSERT INTO dispatches (id, challan_number, sales_order_id, customer_id, batch_id, quantity, dispatch_date, transporter_name, vehicle_number, eway_bill_number, status, driver_phone)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Dispatched', ?)
      `).run(
        id,
        challan_number,
        sales_order_id,
        order.customer_id,
        batch_id || null,
        Number(quantity),
        today,
        transporter_name || 'Balaji Logistics',
        vehicle_number || 'MH 12 AB 1234',
        eway_bill_number || `EWB-${Date.now().toString().slice(-8)}`,
        driver_phone || ''
      );

      // 2. Update sales order status to Dispatched
      db.prepare('UPDATE sales_orders SET status = "Dispatched" WHERE id = ?').run(sales_order_id);

      logAudit('Krishnat Patil', 'Dispatched', 'Dispatch', id, `Generated Challan ${challan_number} for Order ${order.order_number} (${quantity} units)`);
    });

    return res.status(201).json({ success: true, id, challan_number });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET dispatches list
router.get('/dispatches', (req, res) => {
  try {
    const dispatches = db.prepare(`
      SELECT d.*, c.customer_name, so.order_number
      FROM dispatches d
      JOIN customers c ON d.customer_id = c.id
      JOIN sales_orders so ON d.sales_order_id = so.id
      ORDER BY d.rowid DESC
    `).all();
    return res.json(dispatches);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
