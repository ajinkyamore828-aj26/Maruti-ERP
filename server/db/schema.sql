-- Maruti Polymers ERP (PolymerOS) Relational Database Schema
-- Location: Kolhapur, Maharashtra, India

PRAGMA foreign_keys = ON;

-- 1. Users and Authentication
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN (
    'Owner/Director',
    'Sales',
    'Purchase',
    'Storekeeper',
    'Production Supervisor',
    'Quality Inspector',
    'Accountant',
    'System Administrator'
  )),
  phone TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  user_id TEXT,
  user_name TEXT NOT NULL,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  entity_id TEXT,
  details TEXT,
  ip_address TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 3. Raw Materials & Master Catalog
CREATE TABLE IF NOT EXISTS raw_materials (
  id TEXT PRIMARY KEY,
  material_code TEXT UNIQUE NOT NULL,
  material_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Polymer', 'Masterbatch', 'Packaging', 'Additive', 'Auxiliary')),
  current_stock REAL NOT NULL DEFAULT 0.0,
  unit TEXT NOT NULL CHECK (unit IN ('kg', 'pcs', 'g', 'tonnes', 'rolls', 'bags')),
  min_stock REAL NOT NULL DEFAULT 0.0,
  reorder_level REAL NOT NULL DEFAULT 0.0,
  unit_price REAL NOT NULL DEFAULT 0.0,
  warehouse_location TEXT DEFAULT 'Central Warehouse - Raw Materials',
  status TEXT NOT NULL CHECK (status IN ('OK', 'Low Stock', 'Reorder')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 4. Finished Goods (Products)
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Cups', 'Trays', 'Containers', 'Lids', 'Custom')),
  dimensions TEXT,
  weight_grams REAL NOT NULL DEFAULT 0.0,
  current_stock REAL NOT NULL DEFAULT 0.0,
  unit TEXT NOT NULL DEFAULT 'pcs',
  standard_cost REAL NOT NULL DEFAULT 0.0,
  selling_price REAL NOT NULL DEFAULT 0.0,
  hsn_code TEXT NOT NULL DEFAULT '3923',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 5. Bill of Materials (BOM)
CREATE TABLE IF NOT EXISTS boms (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  version TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Draft', 'Approved', 'Deprecated')),
  approved_date TEXT,
  effective_date TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bom_items (
  id TEXT PRIMARY KEY,
  bom_id TEXT NOT NULL,
  material_id TEXT NOT NULL,
  qty_per_unit REAL NOT NULL,
  unit TEXT NOT NULL,
  scrap_factor_pct REAL NOT NULL DEFAULT 0.0,
  FOREIGN KEY (bom_id) REFERENCES boms(id) ON DELETE CASCADE,
  FOREIGN KEY (material_id) REFERENCES raw_materials(id) ON DELETE RESTRICT
);

-- 6. Machines & Maintenance
CREATE TABLE IF NOT EXISTS machines (
  id TEXT PRIMARY KEY,
  machine_code TEXT UNIQUE NOT NULL,
  machine_name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Thermoforming', 'Injection Molding', 'Cutting Tools', 'Printing', 'Auxiliary', 'Utilities')),
  status TEXT NOT NULL CHECK (status IN ('Running', 'Idle', 'Maintenance', 'Breakdown', 'Unknown')),
  utilization_pct INTEGER NOT NULL DEFAULT 0,
  last_maintenance TEXT,
  next_maintenance TEXT,
  hourly_capacity REAL DEFAULT 1000.0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS machine_downtime_logs (
  id TEXT PRIMARY KEY,
  machine_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  recorded_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Resolved',
  remarks TEXT,
  FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE
);

-- 7. Suppliers & Procurement
CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  gstin TEXT,
  city TEXT,
  state TEXT,
  payment_terms TEXT DEFAULT '30 Days Net',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id TEXT PRIMARY KEY,
  po_number TEXT UNIQUE NOT NULL,
  supplier_id TEXT NOT NULL,
  order_date TEXT NOT NULL,
  expected_date TEXT,
  total_amount REAL NOT NULL DEFAULT 0.0,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'In Transit', 'Received', 'Cancelled')),
  notes TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS purchase_order_items (
  id TEXT PRIMARY KEY,
  po_id TEXT NOT NULL,
  material_id TEXT NOT NULL,
  ordered_qty REAL NOT NULL,
  received_qty REAL NOT NULL DEFAULT 0.0,
  unit_price REAL NOT NULL,
  total_price REAL NOT NULL,
  FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (material_id) REFERENCES raw_materials(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS supplier_invoices (
  id TEXT PRIMARY KEY,
  invoice_number TEXT UNIQUE NOT NULL,
  po_id TEXT,
  supplier_id TEXT NOT NULL,
  invoice_date TEXT NOT NULL,
  amount REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Paid', 'Overdue')),
  payment_date TEXT,
  FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE SET NULL,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE RESTRICT
);

-- 8. Material Lots & Stock Movement Ledger
CREATE TABLE IF NOT EXISTS material_lots (
  id TEXT PRIMARY KEY,
  lot_number TEXT UNIQUE NOT NULL,
  material_id TEXT NOT NULL,
  supplier_id TEXT,
  po_id TEXT,
  initial_qty REAL NOT NULL,
  remaining_qty REAL NOT NULL,
  unit TEXT NOT NULL,
  received_date TEXT NOT NULL,
  inspection_status TEXT NOT NULL CHECK (inspection_status IN ('Passed', 'Quarantined', 'Rejected')),
  notes TEXT,
  FOREIGN KEY (material_id) REFERENCES raw_materials(id) ON DELETE RESTRICT,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
  FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL DEFAULT (datetime('now')),
  material_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Purchase Receipt', 'Issue', 'Transfer', 'Adjustment', 'Finished Goods Receipt')),
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  reference TEXT NOT NULL,
  source_location TEXT,
  target_location TEXT,
  performed_by TEXT NOT NULL,
  notes TEXT,
  balance_after REAL NOT NULL,
  FOREIGN KEY (material_id) REFERENCES raw_materials(id) ON DELETE RESTRICT
);

-- 9. Customers, CRM & Quotations
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  customer_code TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  gstin TEXT,
  city TEXT,
  state TEXT NOT NULL,
  address TEXT,
  credit_limit REAL DEFAULT 500000.0,
  payment_terms TEXT DEFAULT '30 Days Net',
  status TEXT NOT NULL CHECK (status IN ('Active', 'Inactive')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS quotations (
  id TEXT PRIMARY KEY,
  quote_number TEXT UNIQUE NOT NULL,
  customer_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  quantity REAL NOT NULL,
  rate REAL NOT NULL,
  total_amount REAL NOT NULL,
  quote_date TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Expired')),
  notes TEXT,
  created_by TEXT,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS pricing_agreements (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  agreed_rate REAL NOT NULL,
  min_order_qty REAL NOT NULL DEFAULT 1000.0,
  effective_date TEXT NOT NULL,
  expiry_date TEXT,
  approved_by TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- 10. Sales Orders
CREATE TABLE IF NOT EXISTS sales_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  customer_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  quantity REAL NOT NULL,
  rate REAL NOT NULL,
  total_amount REAL NOT NULL,
  order_date TEXT NOT NULL,
  requested_delivery_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Confirmed', 'In Production', 'Quality Check', 'Packed', 'Dispatched', 'Cancelled')),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('Pending', 'Partially Paid', 'Paid')) DEFAULT 'Pending',
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- 11. Work Orders & Production
CREATE TABLE IF NOT EXISTS work_orders (
  id TEXT PRIMARY KEY,
  wo_number TEXT UNIQUE NOT NULL,
  sales_order_id TEXT,
  product_id TEXT NOT NULL,
  bom_id TEXT,
  machine_id TEXT,
  planned_qty REAL NOT NULL,
  actual_good_qty REAL NOT NULL DEFAULT 0.0,
  rejected_qty REAL NOT NULL DEFAULT 0.0,
  planned_start TEXT NOT NULL,
  planned_end TEXT NOT NULL,
  actual_start TEXT,
  actual_end TEXT,
  status TEXT NOT NULL CHECK (status IN ('Planned', 'In Progress', 'Pending', 'Completed', 'On Hold', 'Cancelled')),
  progress_pct INTEGER NOT NULL DEFAULT 0,
  supervisor TEXT,
  priority TEXT DEFAULT 'Normal',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (sales_order_id) REFERENCES sales_orders(id) ON DELETE SET NULL,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  FOREIGN KEY (bom_id) REFERENCES boms(id) ON DELETE SET NULL,
  FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS production_batches (
  id TEXT PRIMARY KEY,
  batch_number TEXT UNIQUE NOT NULL,
  work_order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  machine_id TEXT,
  start_time TEXT,
  end_time TEXT,
  produced_qty REAL NOT NULL DEFAULT 0.0,
  scrap_qty REAL NOT NULL DEFAULT 0.0,
  status TEXT NOT NULL CHECK (status IN ('In Production', 'Quarantined', 'Released', 'Rejected')),
  release_date TEXT,
  released_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (work_order_id) REFERENCES work_orders(id) ON DELETE RESTRICT,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS batch_material_usage (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL,
  material_lot_id TEXT,
  material_id TEXT NOT NULL,
  consumed_qty REAL NOT NULL,
  unit TEXT NOT NULL,
  FOREIGN KEY (batch_id) REFERENCES production_batches(id) ON DELETE CASCADE,
  FOREIGN KEY (material_lot_id) REFERENCES material_lots(id) ON DELETE SET NULL,
  FOREIGN KEY (material_id) REFERENCES raw_materials(id) ON DELETE RESTRICT
);

-- 12. Quality Control & Inspections
CREATE TABLE IF NOT EXISTS quality_inspections (
  id TEXT PRIMARY KEY,
  inspection_type TEXT NOT NULL CHECK (inspection_type IN ('Incoming Material', 'In-Process Production', 'Finished Goods Batch')),
  reference_id TEXT NOT NULL,
  inspector_name TEXT NOT NULL,
  inspection_date TEXT NOT NULL,
  sample_size INTEGER NOT NULL DEFAULT 10,
  wall_thickness_mm REAL,
  weight_g REAL,
  visual_defect_rate_pct REAL DEFAULT 0.0,
  drop_test_result TEXT DEFAULT 'Passed',
  seal_strength_pass INTEGER DEFAULT 1,
  result TEXT NOT NULL CHECK (result IN ('Pass', 'Hold', 'Fail')),
  hold_reason TEXT,
  corrective_action TEXT,
  resolved_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 13. Warehouse Packing & Dispatch
CREATE TABLE IF NOT EXISTS dispatches (
  id TEXT PRIMARY KEY,
  challan_number TEXT UNIQUE NOT NULL,
  sales_order_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  batch_id TEXT,
  quantity REAL NOT NULL,
  dispatch_date TEXT NOT NULL,
  transporter_name TEXT NOT NULL DEFAULT 'Balaji Logistics',
  vehicle_number TEXT NOT NULL DEFAULT 'MH 12 AB 1234',
  eway_bill_number TEXT,
  status TEXT NOT NULL CHECK (status IN ('Prepared', 'Dispatched', 'Delivered')),
  driver_phone TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (sales_order_id) REFERENCES sales_orders(id) ON DELETE RESTRICT,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
  FOREIGN KEY (batch_id) REFERENCES production_batches(id) ON DELETE SET NULL
);

-- 14. GST Invoicing & Accounting
CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  invoice_number TEXT UNIQUE NOT NULL,
  sales_order_id TEXT,
  dispatch_id TEXT,
  customer_id TEXT NOT NULL,
  invoice_date TEXT NOT NULL,
  due_date TEXT NOT NULL,
  taxable_value REAL NOT NULL,
  cgst_rate REAL NOT NULL DEFAULT 9.0,
  cgst_amount REAL NOT NULL DEFAULT 0.0,
  sgst_rate REAL NOT NULL DEFAULT 9.0,
  sgst_amount REAL NOT NULL DEFAULT 0.0,
  igst_rate REAL NOT NULL DEFAULT 0.0,
  igst_amount REAL NOT NULL DEFAULT 0.0,
  total_tax REAL NOT NULL DEFAULT 0.0,
  total_amount REAL NOT NULL,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('Paid', 'Pending', 'Overdue')),
  paid_amount REAL NOT NULL DEFAULT 0.0,
  balance_due REAL NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (sales_order_id) REFERENCES sales_orders(id) ON DELETE SET NULL,
  FOREIGN KEY (dispatch_id) REFERENCES dispatches(id) ON DELETE SET NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  invoice_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  payment_date TEXT NOT NULL,
  amount REAL NOT NULL,
  payment_mode TEXT NOT NULL CHECK (payment_mode IN ('NEFT', 'RTGS', 'Cheque', 'UPI', 'Cash')),
  reference_number TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS credit_notes (
  id TEXT PRIMARY KEY,
  cn_number TEXT UNIQUE NOT NULL,
  invoice_id TEXT NOT NULL,
  amount REAL NOT NULL,
  reason TEXT NOT NULL,
  date TEXT NOT NULL,
  approved_by TEXT NOT NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT
);

-- 15. System Settings
CREATE TABLE IF NOT EXISTS system_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  description TEXT
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_stock_movements_mat ON stock_movements(material_id);
CREATE INDEX IF NOT EXISTS idx_work_orders_status ON work_orders(status);
CREATE INDEX IF NOT EXISTS idx_sales_orders_status ON sales_orders(status);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(payment_status);
CREATE INDEX IF NOT EXISTS idx_batches_no ON production_batches(batch_number);

-- 16. Public Website Enquiries & B2B RFQs
CREATE TABLE IF NOT EXISTS public_enquiries (
  id TEXT PRIMARY KEY,
  enquiry_type TEXT NOT NULL CHECK (enquiry_type IN ('General Enquiry', 'Quotation Request')),
  full_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  product_name TEXT,
  estimated_quantity TEXT,
  message TEXT,
  attachment_name TEXT,
  ip_address TEXT,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Under Review', 'Quoted', 'Archived')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_public_enquiries_status ON public_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_public_enquiries_date ON public_enquiries(created_at);
