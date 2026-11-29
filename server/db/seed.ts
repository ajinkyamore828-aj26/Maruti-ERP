import { db, initDatabase, runTransaction } from './connection.js';
import bcrypt from 'bcryptjs';

console.log('[Seed] Initializing database and populating factory records...');
initDatabase();

runTransaction(() => {
  // Clear existing records to ensure clean reproducible state
  const tables = [
    'credit_notes', 'payments', 'invoices', 'dispatches', 'quality_inspections',
    'batch_material_usage', 'production_batches', 'work_orders', 'sales_orders',
    'pricing_agreements', 'quotations', 'customers', 'stock_movements',
    'material_lots', 'supplier_invoices', 'purchase_order_items', 'purchase_orders',
    'suppliers', 'machine_downtime_logs', 'machines', 'bom_items', 'boms',
    'products', 'raw_materials', 'audit_logs', 'users', 'system_settings'
  ];

  for (const table of tables) {
    db.prepare(`DELETE FROM ${table}`).run();
  }

  // 1. System Settings
  const insertSetting = db.prepare('INSERT INTO system_settings (key, value, category, description) VALUES (?, ?, ?, ?)');
  insertSetting.run('company_name', 'Maruti Polymers, Kolhapur', 'Company', 'Registered Trade Name');
  insertSetting.run('gstin', '27AABCM8921P1Z4', 'Taxation', 'Company GST Identification Number');
  insertSetting.run('state_code', '27 (Maharashtra)', 'Taxation', 'Home State Code for CGST+SGST');
  insertSetting.run('plant_address', 'Plot No. C-14, MIDC Shiroli, Kolhapur, Maharashtra - 416122', 'Company', 'Factory Manufacturing Unit Address');
  insertSetting.run('phone', '+91 231 2658900', 'Contact', 'Factory Office Phone');
  insertSetting.run('email', 'operations@marutipolymers.com', 'Contact', 'Operations Email');
  insertSetting.run('cgst_default_rate', '9.0', 'Taxation', 'Default CGST Rate (%)');
  insertSetting.run('sgst_default_rate', '9.0', 'Taxation', 'Default SGST Rate (%)');
  insertSetting.run('igst_default_rate', '18.0', 'Taxation', 'Default IGST Rate (%)');

  // 2. Users
  const passwordHash = bcrypt.hashSync('Maruti@2025', 10);
  const insertUser = db.prepare(`
    INSERT INTO users (id, username, email, password_hash, full_name, role, phone)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertUser.run('USR-01', 'krishnat', 'krishnat.patil@marutipolymers.com', passwordHash, 'Krishnat Patil', 'System Administrator', '+91 98220 11223');
  insertUser.run('USR-02', 'sneha', 'sneha.patil@marutipolymers.com', passwordHash, 'Sneha Patil', 'Sales', '+91 98220 22334');
  insertUser.run('USR-03', 'rohit', 'rohit.deshmukh@marutipolymers.com', passwordHash, 'Rohit Deshmukh', 'Production Supervisor', '+91 98220 33445');
  insertUser.run('USR-04', 'priya', 'priya.sharma@marutipolymers.com', passwordHash, 'Priya Sharma', 'Quality Inspector', '+91 98220 44556');
  insertUser.run('USR-05', 'sanjay', 'sanjay.koli@marutipolymers.com', passwordHash, 'Sanjay Koli', 'Storekeeper', '+91 98220 55667');
  insertUser.run('USR-06', 'rahul', 'rahul.shinde@marutipolymers.com', passwordHash, 'Rahul Shinde', 'Accountant', '+91 98220 66778');

  // 3. Raw Materials (Screen 2 + Comprehensive Filter Coverage)
  const insertMaterial = db.prepare(`
    INSERT INTO raw_materials (id, material_code, material_name, type, current_stock, unit, min_stock, reorder_level, unit_price, status, warehouse_location)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertMaterial.run('MAT-001', 'RM-001', 'PP Resin', 'Polymer', 2500, 'kg', 5000, 3000, 95.0, 'Low Stock', 'Silo Bay A-01');
  insertMaterial.run('MAT-002', 'RM-002', 'White Masterbatch', 'Masterbatch', 800, 'kg', 1500, 1000, 180.0, 'Low Stock', 'Chemical Storage Rack R-02');
  insertMaterial.run('MAT-003', 'RM-003', 'Color Masterbatch', 'Masterbatch', 1200, 'kg', 1000, 800, 220.0, 'OK', 'Chemical Storage Rack R-03');
  insertMaterial.run('MAT-004', 'RM-004', 'Packaging Box', 'Packaging', 5200, 'pcs', 5000, 5500, 18.0, 'OK', 'Packing Bay P-01');
  insertMaterial.run('MAT-005', 'RM-005', 'Film Roll', 'Packaging', 12300, 'pcs', 10000, 12000, 12.0, 'OK', 'Packing Bay P-02');
  insertMaterial.run('MAT-006', 'RM-006', 'Additive Calcium', 'Additive', 450, 'kg', 300, 400, 65.0, 'OK', 'Chemical Storage Rack R-04');
  insertMaterial.run('MAT-007', 'RM-007', 'HDPE Granules B56', 'Polymer', 8500, 'kg', 4000, 6000, 102.0, 'OK', 'Central Warehouse - Raw Materials');
  insertMaterial.run('MAT-008', 'RM-008', 'LLDPE Film Resin 010F18A', 'Polymer', 1400, 'kg', 1200, 1500, 110.0, 'Reorder', 'Central Warehouse - Raw Materials');
  insertMaterial.run('MAT-009', 'RM-009', 'Bio PLA Compound', 'Polymer', 650, 'kg', 800, 1000, 240.0, 'Reorder', 'Chemical Storage Rack R-05');

  // 4. Products (Finished Goods)
  const insertProduct = db.prepare(`
    INSERT INTO products (id, sku, name, category, dimensions, weight_grams, current_stock, unit, standard_cost, selling_price, hsn_code)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertProduct.run('PRD-001', 'FG-200', '200ml Dahi Cup', 'Cups', 'Dia 80mm x H 68mm', 4.35, 45000, 'pcs', 0.85, 1.20, '3923');
  insertProduct.run('PRD-002', 'FG-100', '100ml Curd Cup', 'Cups', 'Dia 70mm x H 45mm', 2.80, 32000, 'pcs', 0.65, 0.95, '3923');
  insertProduct.run('PRD-003', 'FG-TRY', 'Tray (Medium)', 'Trays', '220mm x 160mm x 40mm', 12.50, 18000, 'pcs', 1.45, 2.10, '3923');
  insertProduct.run('PRD-004', 'FG-250', '250ml Cup', 'Cups', 'Dia 80mm x H 85mm', 5.10, 22000, 'pcs', 0.98, 1.45, '3923');
  insertProduct.run('PRD-005', 'FG-100C', '100ml Cup', 'Cups', 'Dia 68mm x H 44mm', 2.70, 28000, 'pcs', 0.62, 0.95, '3923');

  // 5. Bill of Materials (BOM) — Screen 3: BOM for 200ml Dahi Cup (Version 1.2 Approved - Effective 10 Apr 2025)
  const insertBom = db.prepare(`
    INSERT INTO boms (id, product_id, version, status, approved_date, effective_date, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertBom.run('BOM-200', 'PRD-001', '1.2 Approved', 'Approved', '2025-04-10', '2025-04-10', 'Approved recipe for food-grade 200ml Dahi Cup');
  insertBom.run('BOM-100', 'PRD-002', '1.0 Approved', 'Approved', '2025-03-15', '2025-03-15', 'Standard 100ml Curd Cup formula');

  const insertBomItem = db.prepare(`
    INSERT INTO bom_items (id, bom_id, material_id, qty_per_unit, unit, scrap_factor_pct)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  // Recipe from Screen 3: PP Resin 4.2 g, White Masterbatch 0.1 g, Additives 0.05 g
  insertBomItem.run('BOMI-01', 'BOM-200', 'MAT-001', 4.20, 'g', 1.5);
  insertBomItem.run('BOMI-02', 'BOM-200', 'MAT-002', 0.10, 'g', 0.5);
  insertBomItem.run('BOMI-03', 'BOM-200', 'MAT-006', 0.05, 'g', 0.2);

  // Recipe for 100ml
  insertBomItem.run('BOMI-04', 'BOM-100', 'MAT-001', 2.65, 'g', 1.2);
  insertBomItem.run('BOMI-05', 'BOM-100', 'MAT-002', 0.08, 'g', 0.5);
  insertBomItem.run('BOMI-06', 'BOM-100', 'MAT-006', 0.04, 'g', 0.2);

  // 6. Machines & Maintenance (Screen 4)
  const insertMachine = db.prepare(`
    INSERT INTO machines (id, machine_code, machine_name, type, status, utilization_pct, last_maintenance, next_maintenance, hourly_capacity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertMachine.run('MCH-01', 'M-01', 'Thermoforming', 'Thermoforming', 'Running', 78, '12 Apr 2025', '12 May 2025', 2500);
  insertMachine.run('MCH-02', 'M-02', 'Thermoforming', 'Thermoforming', 'Running', 82, '10 Apr 2025', '10 May 2025', 2800);
  insertMachine.run('MCH-03', 'M-03', 'Injection Molding', 'Injection Molding', 'Running', 65, '15 Mar 2025', '15 May 2025', 1800);
  insertMachine.run('MCH-04', 'M-04', 'Injection Molding', 'Injection Molding', 'Maintenance', 0, '18 Mar 2025', '22 Apr 2025', 1800);
  insertMachine.run('MCH-05', 'M-05', 'Cutting Tools', 'Cutting Tools', 'Idle', 0, '15 Apr 2025', '15 May 2025', 3500);
  insertMachine.run('MCH-06', 'M-06', 'Printing', 'Printing', 'Breakdown', 0, '14 Apr 2025', '21 Apr 2025', 4000);
  insertMachine.run('MCH-07', 'M-07', 'Scrap Grinder', 'Auxiliary', 'Running', 45, '05 Apr 2025', '05 May 2025', 1200);
  insertMachine.run('MCH-08', 'M-08', 'Chiller Unit 1', 'Utilities', 'Running', 90, '01 Apr 2025', '01 May 2025', 5000);

  // Recent Downtime Logs (Screen 4)
  const insertDowntime = db.prepare(`
    INSERT INTO machine_downtime_logs (id, machine_id, reason, duration_minutes, recorded_date, status, remarks)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertDowntime.run('DT-01', 'MCH-06', 'Motor issue', 135, '21 Apr', 'Ongoing', 'Drive motor overheating on Printing Station 2');
  insertDowntime.run('DT-02', 'MCH-04', 'Maintenance', 270, '18 Apr', 'Resolved', 'Hydraulic fluid replacement and seal check');
  insertDowntime.run('DT-03', 'MCH-05', 'Mold Setup', 45, '15 Apr', 'Resolved', 'Die replacement for Tray Medium tool changeover');
  insertDowntime.run('DT-04', 'MCH-03', 'Cleaning', 60, '12 Apr', 'Resolved', 'Barrel purging for white masterbatch switch');

  // 7. Customers (Screen 5)
  const insertCustomer = db.prepare(`
    INSERT INTO customers (id, customer_code, customer_name, contact_person, phone, email, gstin, city, state, status, address)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertCustomer.run('CUST-01', 'C-0016', 'Shree Dairy', 'Rahul Patil', '+91 98221 44551', 'orders@shreedairy.com', '27AABCU1234H1Z6', 'Kolhapur', 'Maharashtra', 'Active', 'MIDC Gokul Shirgaon, Kolhapur');
  insertCustomer.run('CUST-02', 'C-0018', 'Sahyadri Foods', 'Priya Shinde', '+91 98221 44552', 'purchase@sahyadrifoods.com', '27AACCS4567B1ZF', 'Sangli', 'Maharashtra', 'Active', 'Kupwad MIDC, Sangli');
  insertCustomer.run('CUST-03', 'C-0024', 'Kapurthala Dairy', 'Suresh Pawar', '+91 98221 44553', 'spawar@kapurthaladairy.in', '03AABCK7890C1ZR', 'Kapurthala', 'Punjab', 'Active', 'Industrial Area, Kapurthala');
  insertCustomer.run('CUST-04', 'C-0030', 'Global Packaging', 'Neha Khan', '+91 98221 44554', 'neha@globalpackaging.org', '27AABCG2345D1ZP', 'Pune', 'Maharashtra', 'Active', 'Bhosari MIDC, Pune');
  insertCustomer.run('CUST-05', 'C-0036', 'Om Sai Foods', 'Manoj Kale', '+91 98221 44555', 'mkale@omsaifoods.net', '27AACCO7890E1ZS', 'Satara', 'Maharashtra', 'Inactive', 'Old MIDC, Satara');

  // 8. Quotations (Screen 5)
  const insertQuote = db.prepare(`
    INSERT INTO quotations (id, quote_number, customer_id, product_id, product_name, quantity, rate, total_amount, quote_date, expiry_date, status, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertQuote.run('QT-01', 'QT-0106', 'CUST-01', 'PRD-001', '200ml Cup', 50000, 1.20, 60000.0, '18 Apr 2025', '18 May 2025', 'Approved', 'Sneha Patil');
  insertQuote.run('QT-02', 'QT-0105', 'CUST-02', 'PRD-003', 'Tray (Medium)', 20000, 2.10, 42000.0, '16 Apr 2025', '16 May 2025', 'Approved', 'Sneha Patil');
  insertQuote.run('QT-03', 'QT-0104', 'CUST-03', 'PRD-005', '100ml Cup', 30000, 0.95, 28500.0, '14 Apr 2025', '14 May 2025', 'Pending', 'Sneha Patil');

  // 9. Pricing Agreements (Screen 5)
  const insertPriceAgreement = db.prepare(`
    INSERT INTO pricing_agreements (id, customer_id, product_id, agreed_rate, min_order_qty, effective_date, expiry_date, approved_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertPriceAgreement.run('PA-01', 'CUST-01', 'PRD-001', 1.20, 20000, '2025-04-01', '2026-03-31', 'Krishnat Patil');
  insertPriceAgreement.run('PA-02', 'CUST-02', 'PRD-003', 2.10, 10000, '2025-04-01', '2026-03-31', 'Krishnat Patil');
  insertPriceAgreement.run('PA-03', 'CUST-03', 'PRD-005', 0.95, 25000, '2025-04-01', '2026-03-31', 'Krishnat Patil');

  // 10. Suppliers & Procurement (Screen 9)
  const insertSupplier = db.prepare(`
    INSERT INTO suppliers (id, code, name, contact_person, phone, email, gstin, city, state, payment_terms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertSupplier.run('SUP-01', 'SUP-01', 'Reliance Polymers Ltd', 'Sunil Mehta', '+91 22 24567890', 'sales@reliancepolymers.com', '27AAACR1234F1Z5', 'Mumbai', 'Maharashtra', '30 Days Net');
  insertSupplier.run('SUP-02', 'SUP-02', 'Sunrise Chemicals', 'Ramesh Shah', '+91 260 2456789', 'info@sunrisechem.in', '24AAACS5678G1Z9', 'Vapi', 'Gujarat', '45 Days Net');
  insertSupplier.run('SUP-03', 'SUP-03', 'Vardhman Polymers', 'Amit Gupta', '+91 20 27456789', 'sales@vardhmanpolymers.com', '27AAACV9012H1Z3', 'Pune', 'Maharashtra', '30 Days Net');
  insertSupplier.run('SUP-04', 'SUP-04', 'Shree Packaging', 'Vijay Kadam', '+91 231 2678901', 'orders@shreepack.co.in', '27AAACS3456J1Z1', 'Kolhapur', 'Maharashtra', '15 Days Net');
  insertSupplier.run('SUP-05', 'SUP-05', 'Galaxy Tubes', 'Nitin Powar', '+91 230 2456789', 'sales@galaxytubes.com', '27AAACG7890K1Z7', 'Ichalkaranji', 'Maharashtra', '30 Days Net');

  // Purchase Orders (Screen 9 + Full Multi-Supplier Status Coverage)
  const insertPO = db.prepare(`
    INSERT INTO purchase_orders (id, po_number, supplier_id, order_date, expected_date, total_amount, status, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertPO.run('PO-01', 'PO-1023', 'SUP-01', '21 Apr 2025', '24 Apr 2025', 350000.0, 'Received', 'Sanjay Koli');
  insertPO.run('PO-02', 'PO-1022', 'SUP-02', '19 Apr 2025', '23 Apr 2025', 85000.0, 'In Transit', 'Sanjay Koli');
  insertPO.run('PO-03', 'PO-1021', 'SUP-03', '17 Apr 2025', '25 Apr 2025', 420000.0, 'Pending', 'Sanjay Koli');
  insertPO.run('PO-04', 'PO-1020', 'SUP-04', '15 Apr 2025', '18 Apr 2025', 42000.0, 'Received', 'Sanjay Koli');
  insertPO.run('PO-05', 'PO-1019', 'SUP-05', '14 Apr 2025', '17 Apr 2025', 118000.0, 'Received', 'Sanjay Koli');
  insertPO.run('PO-06', 'PO-1025', 'SUP-01', '22 Apr 2025', '26 Apr 2025', 450000.0, 'Pending', 'Sanjay Koli');
  insertPO.run('PO-07', 'PO-1018', 'SUP-02', '12 Apr 2025', '16 Apr 2025', 92000.0, 'Received', 'Sanjay Koli');
  insertPO.run('PO-08', 'PO-1024', 'SUP-03', '20 Apr 2025', '24 Apr 2025', 180000.0, 'In Transit', 'Sanjay Koli');
  insertPO.run('PO-09', 'PO-1026', 'SUP-04', '21 Apr 2025', '25 Apr 2025', 55000.0, 'Pending', 'Sanjay Koli');
  insertPO.run('PO-10', 'PO-1017', 'SUP-05', '11 Apr 2025', '15 Apr 2025', 64000.0, 'In Transit', 'Sanjay Koli');

  const insertPOItem = db.prepare(`
    INSERT INTO purchase_order_items (id, po_id, material_id, ordered_qty, received_qty, unit_price, total_price)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertPOItem.run('POI-01', 'PO-01', 'MAT-001', 3684, 3684, 95.0, 350000.0);
  insertPOItem.run('POI-02', 'PO-02', 'MAT-002', 472, 0, 180.0, 85000.0);
  insertPOItem.run('POI-03', 'PO-03', 'MAT-001', 4421, 0, 95.0, 420000.0);
  insertPOItem.run('POI-04', 'PO-04', 'MAT-004', 2333, 2333, 18.0, 42000.0);
  insertPOItem.run('POI-05', 'PO-05', 'MAT-005', 9833, 9833, 12.0, 118000.0);
  insertPOItem.run('POI-06', 'PO-06', 'MAT-007', 4411, 0, 102.0, 450000.0);
  insertPOItem.run('POI-07', 'PO-07', 'MAT-002', 511, 511, 180.0, 92000.0);
  insertPOItem.run('POI-08', 'PO-08', 'MAT-003', 818, 0, 220.0, 180000.0);
  insertPOItem.run('POI-09', 'PO-09', 'MAT-004', 3055, 0, 18.0, 55000.0);
  insertPOItem.run('POI-10', 'PO-10', 'MAT-005', 5333, 0, 12.0, 64000.0);

  // Supplier Invoices (Screen 9)
  const insertSupplierInvoice = db.prepare(`
    INSERT INTO supplier_invoices (id, invoice_number, po_id, supplier_id, invoice_date, amount, status, payment_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertSupplierInvoice.run('SI-01', 'SI-3456', 'PO-01', 'SUP-01', '21 Apr 2025', 350000.0, 'Paid', '21 Apr 2025');
  insertSupplierInvoice.run('SI-02', 'SI-3455', 'PO-02', 'SUP-02', '19 Apr 2025', 85000.0, 'Pending', null);
  insertSupplierInvoice.run('SI-03', 'SI-3454', 'PO-03', 'SUP-03', '16 Apr 2025', 265000.0, 'Paid', '18 Apr 2025');
  insertSupplierInvoice.run('SI-04', 'SI-3453', 'PO-04', 'SUP-04', '15 Apr 2025', 42000.0, 'Paid', '16 Apr 2025');
  insertSupplierInvoice.run('SI-05', 'SI-3452', 'PO-05', 'SUP-05', '14 Apr 2025', 118000.0, 'Paid', '15 Apr 2025');

  // 11. Sales Orders (Screen 6)
  const insertSalesOrder = db.prepare(`
    INSERT INTO sales_orders (id, order_number, customer_id, product_id, quantity, rate, total_amount, order_date, requested_delivery_date, status, payment_status, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertSalesOrder.run('SO-01', 'SO-0089', 'CUST-01', 'PRD-001', 50000, 1.20, 60000.0, '18 Apr 2025', '25 Apr 2025', 'In Production', 'Partially Paid', 'Sneha Patil');
  insertSalesOrder.run('SO-02', 'SO-0088', 'CUST-02', 'PRD-003', 20000, 2.10, 42000.0, '17 Apr 2025', '24 Apr 2025', 'Quality Check', 'Pending', 'Sneha Patil');
  insertSalesOrder.run('SO-03', 'SO-0087', 'CUST-03', 'PRD-005', 30000, 0.95, 28500.0, '16 Apr 2025', '23 Apr 2025', 'Packed', 'Paid', 'Sneha Patil');
  insertSalesOrder.run('SO-04', 'SO-0086', 'CUST-04', 'PRD-004', 40000, 1.45, 58000.0, '15 Apr 2025', '22 Apr 2025', 'Dispatched', 'Pending', 'Sneha Patil');
  insertSalesOrder.run('SO-05', 'SO-0085', 'CUST-05', 'PRD-005', 25000, 0.95, 23750.0, '14 Apr 2025', '21 Apr 2025', 'Confirmed', 'Pending', 'Sneha Patil');

  // Additional Sales Orders to match "12 Open Sales Orders, ₹ 2,48,000" on Dashboard
  insertSalesOrder.run('SO-06', 'SO-0084', 'CUST-01', 'PRD-001', 15000, 1.20, 18000.0, '14 Apr 2025', '22 Apr 2025', 'Confirmed', 'Pending', 'Sneha Patil');
  insertSalesOrder.run('SO-07', 'SO-0083', 'CUST-02', 'PRD-002', 20000, 0.95, 19000.0, '13 Apr 2025', '21 Apr 2025', 'In Production', 'Pending', 'Sneha Patil');
  insertSalesOrder.run('SO-08', 'SO-0082', 'CUST-03', 'PRD-001', 10000, 1.20, 12000.0, '13 Apr 2025', '20 Apr 2025', 'Quality Check', 'Pending', 'Sneha Patil');
  insertSalesOrder.run('SO-09', 'SO-0081', 'CUST-04', 'PRD-003', 5000, 2.10, 10500.0, '12 Apr 2025', '19 Apr 2025', 'Packed', 'Pending', 'Sneha Patil');
  insertSalesOrder.run('SO-10', 'SO-0080', 'CUST-01', 'PRD-002', 8000, 0.95, 7600.0, '12 Apr 2025', '18 Apr 2025', 'In Production', 'Pending', 'Sneha Patil');
  insertSalesOrder.run('SO-11', 'SO-0079', 'CUST-02', 'PRD-004', 12000, 1.45, 17400.0, '11 Apr 2025', '18 Apr 2025', 'Confirmed', 'Pending', 'Sneha Patil');
  insertSalesOrder.run('SO-12', 'SO-0078', 'CUST-04', 'PRD-005', 15000, 0.95, 14250.0, '10 Apr 2025', '17 Apr 2025', 'In Production', 'Pending', 'Sneha Patil');

  // 12. Work Orders (Screen 3 + Full Product & Status Coverage)
  const insertWO = db.prepare(`
    INSERT INTO work_orders (id, wo_number, sales_order_id, product_id, bom_id, machine_id, planned_qty, actual_good_qty, rejected_qty, planned_start, planned_end, actual_start, status, progress_pct, supervisor)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertWO.run('WO-01', 'WO-0045', 'SO-01', 'PRD-001', 'BOM-200', 'MCH-01', 20000, 12000, 240, '21 Apr 08:00', '21 Apr 16:00', '21 Apr 08:15', 'In Progress', 60, 'Rohit Deshmukh');
  insertWO.run('WO-02', 'WO-0046', 'SO-02', 'PRD-002', 'BOM-100', 'MCH-02', 15000, 0, 0, '22 Apr 08:00', '22 Apr 16:00', null, 'Planned', 0, 'Rohit Deshmukh');
  insertWO.run('WO-03', 'WO-0047', 'SO-03', 'PRD-003', null, 'MCH-01', 12000, 0, 0, '23 Apr 08:00', '23 Apr 16:00', null, 'Planned', 0, 'Rohit Deshmukh');
  insertWO.run('WO-04', 'WO-0048', 'SO-04', 'PRD-005', null, 'MCH-03', 30000, 0, 0, '24 Apr 08:00', '24 Apr 16:00', null, 'Pending', 0, 'Rohit Deshmukh');
  insertWO.run('WO-05', 'WO-0044', 'SO-07', 'PRD-002', 'BOM-100', 'MCH-02', 18000, 17200, 450, '19 Apr 08:00', '19 Apr 16:00', '19 Apr 08:10', 'Completed', 100, 'Rohit Deshmukh');
  insertWO.run('WO-06', 'WO-0049', 'SO-04', 'PRD-004', null, 'MCH-01', 25000, 10000, 120, '21 Apr 09:00', '21 Apr 17:00', '21 Apr 09:15', 'In Progress', 40, 'Rohit Deshmukh');
  insertWO.run('WO-07', 'WO-0043', 'SO-05', 'PRD-005', null, 'MCH-02', 25000, 24800, 200, '18 Apr 08:00', '18 Apr 16:00', '18 Apr 08:00', 'Completed', 100, 'Rohit Deshmukh');
  insertWO.run('WO-08', 'WO-0050', 'SO-09', 'PRD-003', null, 'MCH-03', 10000, 0, 0, '25 Apr 08:00', '25 Apr 16:00', null, 'Pending', 0, 'Rohit Deshmukh');

  // 13. Production Batches & Genealogy (Screen 6)
  const insertBatch = db.prepare(`
    INSERT INTO production_batches (id, batch_number, work_order_id, product_id, machine_id, start_time, end_time, produced_qty, scrap_qty, status, release_date, released_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  // Released batch B-0017
  insertBatch.run('BAT-17', 'B-0017', 'WO-01', 'PRD-001', 'MCH-01', '2025-04-18 08:00', '2025-04-18 16:00', 20000, 310, 'Released', '18 Apr 2025', 'Priya Sharma');
  // Quarantined batch B-0015
  insertBatch.run('BAT-15', 'B-0015', 'WO-05', 'PRD-002', 'MCH-02', '2025-04-18 10:00', '2025-04-18 17:30', 17200, 450, 'Quarantined', null, null);
  // Current in-production batch B-0018
  insertBatch.run('BAT-18', 'B-0018', 'WO-01', 'PRD-001', 'MCH-01', '2025-04-21 08:15', null, 12000, 240, 'In Production', null, null);

  // Material Lots for Traceability
  const insertLot = db.prepare(`
    INSERT INTO material_lots (id, lot_number, material_id, supplier_id, po_id, initial_qty, remaining_qty, unit, received_date, inspection_status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertLot.run('LOT-01', 'LOT-PP-2025-04', 'MAT-001', 'SUP-01', 'PO-01', 5000, 2500, 'kg', '2025-04-10', 'Passed', 'Prime virgin PP granules from Reliance');
  insertLot.run('LOT-02', 'LOT-MB-2025-02', 'MAT-002', 'SUP-02', 'PO-02', 1000, 800, 'kg', '2025-04-12', 'Passed', 'Food-grade white pigment masterbatch from Sunrise');
  insertLot.run('LOT-03', 'LOT-ADD-2025-01', 'MAT-006', 'SUP-03', 'PO-03', 500, 450, 'kg', '2025-04-05', 'Passed', 'Slip additive masterbatch');

  // Batch Material Usage for Traceability Engine
  const insertUsage = db.prepare(`
    INSERT INTO batch_material_usage (id, batch_id, material_lot_id, material_id, consumed_qty, unit)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertUsage.run('USE-01', 'BAT-17', 'LOT-01', 'MAT-001', 84.0, 'kg');
  insertUsage.run('USE-02', 'BAT-17', 'LOT-02', 'MAT-002', 2.0, 'kg');
  insertUsage.run('USE-03', 'BAT-17', 'LOT-03', 'MAT-006', 1.0, 'kg');

  // 14. Quality Inspections (Quality Holds & Release + Pass/Hold/Fail Coverage)
  const insertInspection = db.prepare(`
    INSERT INTO quality_inspections (id, inspection_type, reference_id, inspector_name, inspection_date, sample_size, wall_thickness_mm, weight_g, visual_defect_rate_pct, drop_test_result, seal_strength_pass, result, hold_reason, corrective_action, resolved_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertInspection.run('QI-01', 'Finished Goods Batch', 'Batch B-0017', 'Priya Sharma', '18 Apr 2025', 20, 0.48, 4.34, 0.0, 'Passed', 1, 'Pass', null, null, '18 Apr 2025');
  insertInspection.run('QI-02', 'Finished Goods Batch', 'Batch B-0015', 'Priya Sharma', '18 Apr 2025', 25, 0.38, 3.90, 4.2, 'Failed', 0, 'Hold', 'Wall thickness deviation below 0.42mm tolerance at rim', 'Temperature zone 3 recalibrated on M-02; reinspection scheduled', null);
  insertInspection.run('QI-03', 'Incoming Material', 'LOT-PP-2025-04', 'Priya Sharma', '10 Apr 2025', 5, null, null, 0.0, 'Passed', 1, 'Pass', null, null, '10 Apr 2025');
  insertInspection.run('QI-04', 'Finished Goods Batch', 'Batch B-0014', 'Priya Sharma', '17 Apr 2025', 30, 0.35, 3.75, 7.5, 'Failed', 0, 'Fail', 'Micro-cracking on bottom fold during drop test', 'Batch rejected and sent for regrinding', '18 Apr 2025');
  insertInspection.run('QI-05', 'Incoming Material', 'LOT-MB-2025-03', 'Priya Sharma', '16 Apr 2025', 5, null, null, 12.0, 'Failed', 0, 'Fail', 'Masterbatch dispersion uneven with visible carbon specks', 'Consignment rejected and quarantined for supplier return', '17 Apr 2025');
  insertInspection.run('QI-06', 'In-Process Production', 'Batch B-0018', 'Priya Sharma', '21 Apr 2025', 15, 0.47, 4.32, 0.0, 'Passed', 1, 'Pass', null, null, '21 Apr 2025');

  // 15. Stock Movement Ledger (Screen 2)
  const insertMovement = db.prepare(`
    INSERT INTO stock_movements (id, date, material_id, type, quantity, unit, reference, source_location, target_location, performed_by, notes, balance_after)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertMovement.run('MOV-01', '21 Apr 2025', 'MAT-001', 'Purchase Receipt', 5000, 'kg', 'PO-1023', 'Supplier Reliance', 'Silo Bay A-01', 'Sanjay Koli', 'Inward consignment cleared by QC', 2500);
  insertMovement.run('MOV-02', '20 Apr 2025', 'MAT-002', 'Issue', 200, 'kg', 'WO-0045', 'Chemical Storage Rack R-02', 'Machine M-01 Hopper', 'Sanjay Koli', 'Production issue for 200ml Dahi Cup run', 800);
  insertMovement.run('MOV-03', '19 Apr 2025', 'MAT-005', 'Transfer', 2500, 'pcs', 'ST-0012', 'Packing Bay P-02', 'Packaging Line 1', 'Sanjay Koli', 'Inter-bay transfer for sealing unit', 12300);
  insertMovement.run('MOV-04', '18 Apr 2025', 'MAT-003', 'Purchase Receipt', 1200, 'kg', 'PO-1021', 'Supplier Vardhman', 'Chemical Storage Rack R-03', 'Sanjay Koli', 'Receipt under PO-1021', 1200);

  // 16. Warehouse Dispatches (Screen 6 & 10)
  const insertDispatch = db.prepare(`
    INSERT INTO dispatches (id, challan_number, sales_order_id, customer_id, batch_id, quantity, dispatch_date, transporter_name, vehicle_number, eway_bill_number, status, driver_phone)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertDispatch.run('DSP-01', 'DC-0096', 'SO-01', 'CUST-01', 'BAT-17', 20000, '21 Apr 2025', 'Balaji Logistics', 'MH 12 AB 1234', '125434678912', 'Dispatched', '+91 94220 88991');
  insertDispatch.run('DSP-02', 'DC-0095', 'SO-04', 'CUST-04', null, 40000, '20 Apr 2025', 'Shree Transport', 'MH 09 CV 5678', '125434678911', 'Delivered', '+91 94220 77882');

  // 17. Invoices & GST Accounting (Screen 7 + Complete Customer & Status Coverage)
  const insertInvoice = db.prepare(`
    INSERT INTO invoices (id, invoice_number, sales_order_id, dispatch_id, customer_id, invoice_date, due_date, taxable_value, cgst_rate, cgst_amount, sgst_rate, sgst_amount, igst_rate, igst_amount, total_tax, total_amount, payment_status, paid_amount, balance_due)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertInvoice.run('INV-01', 'INV-2025-012', 'SO-01', 'DSP-01', 'CUST-01', '21 Apr 2025', '21 May 2025', 105932.20, 9.0, 9533.90, 9.0, 9533.90, 0.0, 0.0, 19067.80, 125000.0, 'Paid', 125000.0, 0.0);
  insertInvoice.run('INV-02', 'INV-2025-011', 'SO-02', null, 'CUST-02', '19 Apr 2025', '19 May 2025', 81779.66, 9.0, 7360.17, 9.0, 7360.17, 0.0, 0.0, 14720.34, 96500.0, 'Pending', 0.0, 96500.0);
  insertInvoice.run('INV-03', 'INV-2025-010', 'SO-03', null, 'CUST-03', '16 Apr 2025', '16 May 2025', 182203.39, 0.0, 0.0, 0.0, 0.0, 18.0, 32796.61, 32796.61, 215000.0, 'Paid', 215000.0, 0.0);
  insertInvoice.run('INV-04', 'INV-2025-009', 'SO-04', 'DSP-02', 'CUST-04', '13 Apr 2025', '13 May 2025', 62711.86, 9.0, 5644.07, 9.0, 5644.07, 0.0, 0.0, 11288.14, 74000.0, 'Overdue', 0.0, 74000.0);
  insertInvoice.run('INV-05', 'INV-2025-008', 'SO-05', null, 'CUST-05', '12 Apr 2025', '12 May 2025', 94915.25, 9.0, 8542.38, 9.0, 8542.38, 0.0, 0.0, 17084.75, 112000.0, 'Paid', 112000.0, 0.0);
  insertInvoice.run('INV-06', 'INV-2025-013', 'SO-06', null, 'CUST-01', '22 Apr 2025', '22 May 2025', 45000.0, 9.0, 4050.0, 9.0, 4050.0, 0.0, 0.0, 8100.0, 53100.0, 'Pending', 0.0, 53100.0);
  insertInvoice.run('INV-07', 'INV-2025-014', 'SO-07', null, 'CUST-02', '14 Apr 2025', '14 May 2025', 57627.12, 9.0, 5186.44, 9.0, 5186.44, 0.0, 0.0, 10372.88, 68000.0, 'Paid', 68000.0, 0.0);
  insertInvoice.run('INV-08', 'INV-2025-015', 'SO-08', null, 'CUST-03', '10 Apr 2025', '10 May 2025', 42372.88, 0.0, 0.0, 0.0, 0.0, 18.0, 7627.12, 7627.12, 50000.0, 'Overdue', 0.0, 50000.0);
  insertInvoice.run('INV-09', 'INV-2025-016', 'SO-11', null, 'CUST-04', '11 Apr 2025', '11 May 2025', 74576.27, 9.0, 6711.86, 9.0, 6711.86, 0.0, 0.0, 13423.73, 88000.0, 'Pending', 0.0, 88000.0);
  insertInvoice.run('INV-10', 'INV-2025-017', 'SO-12', null, 'CUST-05', '09 Apr 2025', '09 May 2025', 38135.59, 9.0, 3432.20, 9.0, 3432.20, 0.0, 0.0, 6864.41, 45000.0, 'Overdue', 0.0, 45000.0);

  // Payments (Screen 7)
  const insertPayment = db.prepare(`
    INSERT INTO payments (id, invoice_id, customer_id, payment_date, amount, payment_mode, reference_number, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertPayment.run('PAY-01', 'INV-01', 'CUST-01', '21 Apr 2025', 125000.0, 'RTGS', 'HDFC0001234987', 'Full settlement for invoice INV-2025-012');
  insertPayment.run('PAY-02', 'INV-03', 'CUST-03', '17 Apr 2025', 215000.0, 'NEFT', 'PUNB0004567891', 'Received against Kapurthala consignment');
  insertPayment.run('PAY-03', 'INV-05', 'CUST-05', '14 Apr 2025', 112000.0, 'Cheque', 'CHQ-778901', 'Cleared in SBI Kolhapur');

  // Credit Notes (Screen 7 - Invoicing & Accounting)
  const insertCreditNote = db.prepare(`
    INSERT INTO credit_notes (id, cn_number, invoice_id, amount, reason, date, approved_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertCreditNote.run('CN-01', 'CN-2025-001', 'INV-01', 4500.0, 'Transit Damage (500 pcs 200ml Dahi Cup returned)', '22 Apr 2025', 'Rahul Shinde');
  insertCreditNote.run('CN-02', 'CN-2025-002', 'INV-03', 7800.0, 'Volume Rebate (Contract SLA discount on bulk packaging)', '18 Apr 2025', 'Rahul Shinde');
  insertCreditNote.run('CN-03', 'CN-2025-003', 'INV-05', 2100.0, 'Rate Revision Adjustment (HSN 3923 differential)', '15 Apr 2025', 'Rahul Shinde');

  // 18. Audit Logs (Screen 10)
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, timestamp, user_id, user_name, action, module, entity_id, details, ip_address)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAudit.run('AUD-01', '21 Apr 2025, 10:24', 'USR-01', 'Krishnat Patil', 'Created', 'Sales Order', 'SO-0089', 'Created SO-0089 for Shree Dairy (50,000 units 200ml Cup)', '192.168.1.10');
  insertAudit.run('AUD-02', '20 Apr 2025, 16:12', 'USR-02', 'Sneha Patil', 'Updated', 'Customer', 'C-0016', 'Updated GSTIN and shipping address verification', '192.168.1.25');
  insertAudit.run('AUD-03', '19 Apr 2025, 11:05', 'USR-03', 'Rohit Deshmukh', 'Approved', 'Production', 'WO-0045', 'Approved production release on Thermoforming M-01', '192.168.1.30');
  insertAudit.run('AUD-04', '18 Apr 2025, 14:30', 'USR-04', 'Priya Sharma', 'Quality Check', 'Quality Check', 'Batch B-0015', 'Flagged wall thickness deviation (Hold raised)', '192.168.1.42');
  insertAudit.run('AUD-05', '17 Apr 2025, 09:21', 'USR-05', 'Sanjay Koli', 'Created', 'Purchase Order', 'PO-1023', 'Generated PO-1023 for Reliance Polymers (PP Resin)', '192.168.1.15');

  console.log('[Seed] Database successfully populated with verified factory baseline!');
});
