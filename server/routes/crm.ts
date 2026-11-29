import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import { logAudit } from '../middleware/audit.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET all customers
router.get('/customers', (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = 'SELECT * FROM customers WHERE 1=1';
    const params: any[] = [];

    if (status && status !== 'All Status') {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (customer_code LIKE ? OR customer_name LIKE ? OR contact_person LIKE ? OR gstin LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY customer_code ASC';
    const customers = db.prepare(sql).all(...params);
    return res.json(customers);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST create customer
router.post('/customers', (req, res) => {
  try {
    const { customer_name, contact_person, phone, email, gstin, city, state, address } = req.body;
    if (!customer_name || !contact_person || !gstin) {
      return res.status(400).json({ error: 'Missing mandatory customer information' });
    }

    const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM customers').get();
    const customer_code = `C-00${String(countRow.cnt * 6 + 16).padStart(2, '0')}`;
    const id = `CUST-${uuidv4().substring(0, 6).toUpperCase()}`;

    runTransaction(() => {
      db.prepare(`
        INSERT INTO customers (id, customer_code, customer_name, contact_person, phone, email, gstin, city, state, address, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')
      `).run(id, customer_code, customer_name, contact_person, phone || '', email || '', gstin, city || 'Kolhapur', state || 'Maharashtra', address || '');

      logAudit('Sneha Patil', 'Created', 'Customer', id, `Registered customer ${customer_code} (${customer_name})`);
    });

    return res.status(201).json({ success: true, id, customer_code });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET quotations
router.get('/quotations', (req, res) => {
  try {
    const quotes = db.prepare(`
      SELECT q.*, c.customer_name
      FROM quotations q
      JOIN customers c ON q.customer_id = c.id
      ORDER BY q.rowid DESC
    `).all();
    return res.json(quotes);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST create quotation
router.post('/quotations', (req, res) => {
  try {
    const { customer_id, product_id, quantity, rate } = req.body;
    if (!customer_id || !product_id || !quantity || !rate) {
      return res.status(400).json({ error: 'Missing mandatory quotation details' });
    }

    const product: any = db.prepare('SELECT name FROM products WHERE id = ?').get(product_id);
    const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM quotations').get();
    const quote_number = `QT-01${String(countRow.cnt + 7).padStart(2, '0')}`;
    const id = `QT-${uuidv4().substring(0, 6).toUpperCase()}`;

    const total = Number(quantity) * Number(rate);
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const expiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    runTransaction(() => {
      db.prepare(`
        INSERT INTO quotations (id, quote_number, customer_id, product_id, product_name, quantity, rate, total_amount, quote_date, expiry_date, status, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Sneha Patil')
      `).run(id, quote_number, customer_id, product_id, product?.name || 'Custom Polymer Product', Number(quantity), Number(rate), total, today, expiry);

      logAudit('Sneha Patil', 'Created', 'Quotation', id, `Created ${quote_number} for ₹ ${total.toLocaleString('en-IN')}`);
    });

    return res.status(201).json({ success: true, id, quote_number });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH approve quotation -> converts into sales order optionally
router.patch('/quotations/:id/approve', (req, res) => {
  try {
    const { id } = req.params;
    const { createSalesOrder } = req.body;

    const quote: any = db.prepare('SELECT * FROM quotations WHERE id = ?').get(id);
    if (!quote) return res.status(404).json({ error: 'Quotation not found' });

    runTransaction(() => {
      db.prepare('UPDATE quotations SET status = "Approved" WHERE id = ?').run(id);

      let soNumber = null;
      if (createSalesOrder) {
        const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM sales_orders').get();
        soNumber = `SO-00${String(countRow.cnt + 90).padStart(2, '0')}`;
        const soId = `SO-${uuidv4().substring(0, 6).toUpperCase()}`;
        const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        const delivery = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

        db.prepare(`
          INSERT INTO sales_orders (id, order_number, customer_id, product_id, quantity, rate, total_amount, order_date, requested_delivery_date, status, payment_status, created_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', 'Pending', 'Sneha Patil')
        `).run(soId, soNumber, quote.customer_id, quote.product_id, quote.quantity, quote.rate, quote.total_amount, today, delivery);

        logAudit('Krishnat Patil', 'Created', 'Sales Order', soId, `Generated ${soNumber} from Quotation ${quote.quote_number}`);
      }

      logAudit('Krishnat Patil', 'Approved', 'Quotation', id, `Approved quotation ${quote.quote_number}`);
    });

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET pricing agreements
router.get('/pricing-agreements', (req, res) => {
  try {
    const agreements = db.prepare(`
      SELECT pa.*, c.customer_name, c.customer_code, p.name as product_name, p.sku as product_sku
      FROM pricing_agreements pa
      JOIN customers c ON pa.customer_id = c.id
      JOIN products p ON pa.product_id = p.id
      ORDER BY pa.effective_date DESC
    `).all();
    return res.json(agreements);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
