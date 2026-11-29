import { Router } from 'express';
import { db } from '../db/connection.js';

const router = Router();

router.get('/', (req, res) => {
  try {
    const rawQuery = (req.query.q as string || '').trim().toLowerCase();
    
    // Quick module navigation actions that match the query
    const modules = [
      { key: 'dashboard', title: 'Overview & Production Metrics', section: 'Operations', icon: 'LayoutDashboard', keywords: 'dashboard home overview metrics stats chart oee summary' },
      { key: 'inventory', title: 'Inventory & Raw Materials', section: 'Operations', icon: 'Layers', keywords: 'inventory raw materials stock resin polymer masterbatch packaging rolls' },
      { key: 'production', title: 'Production & Work Orders', section: 'Operations', icon: 'Cpu', keywords: 'production work orders bom line thermoforming extrusion batches schedule' },
      { key: 'machines', title: 'Machines & OEE Tracking', section: 'Operations', icon: 'Gauge', keywords: 'machines oee equipment maintenance breakdown downtime thermoformer extruder' },
      { key: 'quality', title: 'Quality Control & Holds', section: 'Operations', icon: 'ShieldCheck', keywords: 'quality control qc inspections testing quarantine hold certificate test inspection' },
      { key: 'procurement', title: 'Procurement & Purchase Orders', section: 'Commercial', icon: 'ShoppingBag', keywords: 'procurement purchase orders suppliers vendors po bills raw material buy' },
      { key: 'dispatch', title: 'Dispatch & Gate Passes', section: 'Operations', icon: 'Truck', keywords: 'dispatch delivery challan gate pass transporter logistics shipment vehicles' },
      { key: 'crm', title: 'Sales & Customer CRM', section: 'Commercial', icon: 'Users', keywords: 'sales crm customers clients quotations quotes leads accounts amul chitale' },
      { key: 'invoicing', title: 'Invoicing & GST Accounting', section: 'Commercial', icon: 'Receipt', keywords: 'invoicing invoices bills payments gst tax cgst sgst accounting credit notes' },
      { key: 'reports', title: 'Reports & Business Analytics', section: 'Commercial', icon: 'BarChart3', keywords: 'reports analytics export financial production yield summary audit trends' },
      { key: 'masters', title: 'Master Catalog & Products', section: 'System', icon: 'Boxes', keywords: 'masters products catalog sku finished goods molds units items' },
      { key: 'users', title: 'User Accounts & Access', section: 'Administration', icon: 'UserCheck', keywords: 'users employees staff accounts passwords permissions roles access provision' },
      { key: 'roles', title: 'Roles & Permission Matrix', section: 'Administration', icon: 'Lock', keywords: 'roles permissions access rbac security privilege matrix control' },
      { key: 'audit', title: 'Audit Trail & Activity Logs', section: 'Administration', icon: 'Shield', keywords: 'audit logs security activity tracking changes compliance history' },
      { key: 'integrations', title: 'Integration Settings & APIs', section: 'Administration', icon: 'Network', keywords: 'integrations api smtp email sms payment gateway storage settings config' },
      { key: 'profile', title: 'My Profile & Security', section: 'Administration', icon: 'User', keywords: 'profile password security account credentials email phone' },
    ];

    const matchedModules = rawQuery
      ? modules.filter(m => 
          m.title.toLowerCase().includes(rawQuery) || 
          m.section.toLowerCase().includes(rawQuery) || 
          m.keywords.includes(rawQuery)
        )
      : modules.slice(0, 5);

    if (!rawQuery) {
      return res.json({
        modules: matchedModules,
        products: [],
        materials: [],
        workOrders: [],
        customers: [],
        invoices: [],
        machines: [],
        users: []
      });
    }

    const wild = `%${rawQuery}%`;

    // 1. Finished Products
    const products = db.prepare(`
      SELECT id, sku, name, category, current_stock, unit, selling_price
      FROM products
      WHERE LOWER(sku) LIKE ? OR LOWER(name) LIKE ? OR LOWER(category) LIKE ?
      LIMIT 6
    `).all(wild, wild, wild);

    // 2. Raw Materials
    const materials = db.prepare(`
      SELECT id, material_code, material_name, type, current_stock, unit, status
      FROM raw_materials
      WHERE LOWER(material_code) LIKE ? OR LOWER(material_name) LIKE ? OR LOWER(type) LIKE ?
      LIMIT 6
    `).all(wild, wild, wild);

    // 3. Work Orders
    const workOrders = db.prepare(`
      SELECT wo.id, wo.wo_number, p.name as product_name, wo.planned_qty, wo.status, wo.planned_start
      FROM work_orders wo
      LEFT JOIN products p ON wo.product_id = p.id
      WHERE LOWER(wo.wo_number) LIKE ? OR LOWER(p.name) LIKE ? OR LOWER(wo.status) LIKE ?
      LIMIT 6
    `).all(wild, wild, wild);

    // 4. Customers
    const customers = db.prepare(`
      SELECT id, customer_code, customer_name, contact_person, city, state, phone
      FROM customers
      WHERE LOWER(customer_code) LIKE ? OR LOWER(customer_name) LIKE ? OR LOWER(contact_person) LIKE ? OR LOWER(city) LIKE ?
      LIMIT 6
    `).all(wild, wild, wild, wild);

    // 5. Invoices
    const invoices = db.prepare(`
      SELECT inv.id, inv.invoice_number, c.customer_name, inv.total_amount, inv.payment_status, inv.invoice_date
      FROM invoices inv
      LEFT JOIN customers c ON inv.customer_id = c.id
      WHERE LOWER(inv.invoice_number) LIKE ? OR LOWER(c.customer_name) LIKE ? OR LOWER(inv.payment_status) LIKE ?
      LIMIT 6
    `).all(wild, wild, wild);

    // 6. Machines
    const machines = db.prepare(`
      SELECT id, machine_code, machine_name, type, status, utilization_pct
      FROM machines
      WHERE LOWER(machine_code) LIKE ? OR LOWER(machine_name) LIKE ? OR LOWER(type) LIKE ? OR LOWER(status) LIKE ?
      LIMIT 6
    `).all(wild, wild, wild, wild);

    // 7. Users
    const users = db.prepare(`
      SELECT id, username, full_name, email, role, is_active
      FROM users
      WHERE LOWER(username) LIKE ? OR LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(role) LIKE ?
      LIMIT 6
    `).all(wild, wild, wild, wild);

    res.json({
      modules: matchedModules,
      products,
      materials,
      workOrders,
      customers,
      invoices,
      machines,
      users
    });
  } catch (err: any) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Search failed', details: err?.message });
  }
});

export default router;
