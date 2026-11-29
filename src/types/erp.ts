// TypeScript domain models for Maruti Polymers ERP (PolymerOS)

export type UserRole = 
  | 'Owner/Director'
  | 'Sales'
  | 'Purchase'
  | 'Storekeeper'
  | 'Production Supervisor'
  | 'Quality Inspector'
  | 'Accountant'
  | 'System Administrator';

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  department?: string;
  phone?: string;
  avatarColor?: string;
  avatarUrl?: string;
  isActive?: boolean | number;
  status?: string;
  lastLogin?: string;
  createdAt?: string;
}

export interface RolePermission {
  module: string;
  canView: boolean | number;
  canCreate: boolean | number;
  canEdit: boolean | number;
  canDelete: boolean | number;
  canExport: boolean | number;
}

export interface Role {
  id: string;
  name: string;
  category: string;
  description?: string;
  isSystem?: boolean | number;
  userCount?: number;
  permissions?: RolePermission[];
}

export interface RawMaterial {
  id: string;
  material_code: string;
  material_name: string;
  type: 'Polymer' | 'Masterbatch' | 'Packaging' | 'Additive' | 'Auxiliary';
  current_stock: number;
  unit: string;
  min_stock: number;
  reorder_level: number;
  unit_price: number;
  warehouse_location: string;
  status: 'OK' | 'Low Stock' | 'Reorder';
  notes?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  dimensions?: string;
  weight_grams: number;
  current_stock: number;
  unit: string;
  standard_cost: number;
  selling_price: number;
  hsn_code: string;
  is_active: number;
}

export interface StockMovement {
  id: string;
  date: string;
  material_id?: string;
  material_code?: string;
  material_name?: string;
  type: 'Purchase Receipt' | 'Issue' | 'Transfer' | 'Adjustment' | 'Finished Goods Receipt';
  quantity: number;
  unit: string;
  reference: string;
  performed_by: string;
  notes?: string;
  balance_after: number;
}

export interface WorkOrder {
  id: string;
  wo_number: string;
  sales_order_id?: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  bom_id?: string;
  machine_id?: string;
  machine_name?: string;
  planned_qty: number;
  actual_good_qty: number;
  rejected_qty: number;
  planned_start: string;
  planned_end: string;
  actual_start?: string;
  actual_end?: string;
  status: 'Planned' | 'In Progress' | 'Pending' | 'Completed' | 'On Hold';
  progress_pct: number;
  supervisor: string;
  priority: string;
}

export interface BomItem {
  id: string;
  bom_id: string;
  material_id: string;
  material_name: string;
  material_code: string;
  qty_per_unit: number;
  unit: string;
  scrap_factor_pct: number;
}

export interface Bom {
  id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  version: string;
  status: 'Draft' | 'Approved' | 'Deprecated';
  approved_date?: string;
  effective_date: string;
  notes?: string;
  items: BomItem[];
}

export interface Machine {
  id: string;
  machine_code: string;
  machine_name: string;
  type: 'Thermoforming' | 'Injection Molding' | 'Cutting Tools' | 'Printing' | 'Auxiliary' | 'Utilities';
  status: 'Running' | 'Idle' | 'Maintenance' | 'Breakdown' | 'Unknown';
  utilization_pct: number;
  last_maintenance: string;
  next_maintenance: string;
  hourly_capacity: number;
}

export interface DowntimeLog {
  id: string;
  machine_id: string;
  machine_code: string;
  machine_name: string;
  reason: string;
  duration_minutes: number;
  recorded_date: string;
  status: string;
  remarks?: string;
}

export interface Customer {
  id: string;
  customer_code: string;
  customer_name: string;
  contact_person: string;
  phone?: string;
  email?: string;
  gstin?: string;
  city?: string;
  state: string;
  address?: string;
  status: 'Active' | 'Inactive';
}

export interface Quotation {
  id: string;
  quote_number: string;
  customer_id: string;
  customer_name: string;
  product_id: string;
  product_name: string;
  quantity: number;
  rate: number;
  total_amount: number;
  quote_date: string;
  expiry_date: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Expired';
}

export interface SalesOrder {
  id: string;
  order_number: string;
  customer_id: string;
  customer_name: string;
  customer_code: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  quantity: number;
  rate: number;
  total_amount: number;
  order_date: string;
  requested_delivery_date: string;
  status: 'Confirmed' | 'In Production' | 'Quality Check' | 'Packed' | 'Dispatched' | 'Cancelled';
  payment_status: 'Pending' | 'Partially Paid' | 'Paid';
}

export interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier_id: string;
  supplier_name: string;
  material_name?: string;
  order_date: string;
  expected_date?: string;
  total_amount: number;
  status: 'Pending' | 'In Transit' | 'Received' | 'Cancelled';
  created_by?: string;
}

export interface SupplierInvoice {
  id: string;
  invoice_number: string;
  supplier_id?: string;
  supplier_name: string;
  amount: number;
  status: 'Pending' | 'Paid' | 'Overdue';
  invoice_date: string;
  payment_date?: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  customer_id: string;
  customer_name: string;
  customer_code: string;
  customer_gstin?: string;
  customer_state?: string;
  invoice_date: string;
  due_date: string;
  taxable_value: number;
  cgst_rate: number;
  cgst_amount: number;
  sgst_rate: number;
  sgst_amount: number;
  igst_rate: number;
  igst_amount: number;
  total_tax: number;
  total_amount: number;
  payment_status: 'Paid' | 'Pending' | 'Overdue';
  paid_amount: number;
  balance_due: number;
}

export interface Payment {
  id: string;
  invoice_id: string;
  invoice_number: string;
  customer_id?: string;
  customer_name: string;
  payment_date: string;
  amount: number;
  payment_mode: 'NEFT' | 'RTGS' | 'Cheque' | 'UPI' | 'Cash';
  reference_number?: string;
  notes?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user_id?: string;
  user_name: string;
  user_role?: string;
  user_avatar_color?: string;
  action: string;
  module: string;
  entity_id?: string;
  details?: string;
  ip_address?: string;
  severity?: 'info' | 'warning' | 'error';
  user_agent?: string;
  related_data?: any;
}

export type IntegrationCategory = 
  | 'Email' 
  | 'SMS' 
  | 'Payment Gateway' 
  | 'Maps & Location' 
  | 'Cloud Storage' 
  | 'Other Integrations';

export type IntegrationStatus = 
  | 'Connected' 
  | 'Configured' 
  | 'Not Configured' 
  | 'Connection Failed' 
  | 'Disabled';

export interface IntegrationProvider {
  id: string;
  category: IntegrationCategory;
  name: string;
  provider: string;
  purpose: string;
  status: IntegrationStatus;
  is_enabled: boolean;
  last_tested?: string | null;
  test_result_message?: string | null;
  config: Record<string, any>;
}

export interface NotificationPreference {
  id: string;
  channel: 'Email' | 'SMS';
  event_key: string;
  event_name: string;
  description: string;
  is_enabled: boolean;
}
