// PolymerOS ERP API Client

const API_BASE = '/api';

export async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('maruti_erp_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ error: 'Network request failed' }));
    throw new Error(errorBody.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// 1. Auth & Me
export const getActiveUser = () => apiRequest<{ user: any }>('/auth/me');

// 2. Dashboard
export const getDashboardOverview = (range?: string) => 
  apiRequest<any>(`/dashboard/overview${range ? `?range=${encodeURIComponent(range)}` : ''}`);

// 3. Inventory
export const getMaterials = (params?: { search?: string; status?: string; warehouse?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/inventory/materials${query ? `?${query}` : ''}`);
};
export const addMaterial = (data: any) => apiRequest<any>('/inventory/materials', { method: 'POST', body: JSON.stringify(data) });
export const getFinishedGoods = () => apiRequest<any[]>('/inventory/finished-goods');
export const getStockMovements = (params?: { warehouse?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/inventory/movements${query ? `?${query}` : ''}`);
};
export const recordStockMovement = (data: any) => apiRequest<any>('/inventory/movements', { method: 'POST', body: JSON.stringify(data) });

// 4. Production & BOM
export const getWorkOrders = (params?: { status?: string; product_id?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/production/work-orders${query ? `?${query}` : ''}`);
};
export const createWorkOrder = (data: any) => apiRequest<any>('/production/work-orders', { method: 'POST', body: JSON.stringify(data) });
export const updateWorkOrderStatus = (id: string, data: any) => apiRequest<any>(`/production/work-orders/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) });
export const getBoms = () => apiRequest<any[]>('/production/boms');
export const getProductionStats = () => apiRequest<any>('/production/stats');

// 5. Machines & Maintenance
export const getMachines = (params?: { status?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/machines${query ? `?${query}` : ''}`);
};
export const addMachine = (data: any) => apiRequest<any>('/machines', { method: 'POST', body: JSON.stringify(data) });
export const updateMachineStatus = (id: string, data: any) => apiRequest<any>(`/machines/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) });
export const getDowntimeLogs = () => apiRequest<any[]>('/machines/downtime');
export const recordDowntime = (data: any) => apiRequest<any>('/machines/downtime', { method: 'POST', body: JSON.stringify(data) });
export const getMachineUtilizationChart = (params?: { status?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/machines/utilization-chart${query ? `?${query}` : ''}`);
};

// 6. CRM & Quotations
export const getCustomers = (params?: { status?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/crm/customers${query ? `?${query}` : ''}`);
};
export const addCustomer = (data: any) => apiRequest<any>('/crm/customers', { method: 'POST', body: JSON.stringify(data) });
export const getQuotations = () => apiRequest<any[]>('/crm/quotations');
export const createQuotation = (data: any) => apiRequest<any>('/crm/quotations', { method: 'POST', body: JSON.stringify(data) });
export const approveQuotation = (id: string, createSalesOrder: boolean) => apiRequest<any>(`/crm/quotations/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ createSalesOrder }) });
export const getPricingAgreements = () => apiRequest<any[]>('/crm/pricing-agreements');

// 7. Orders Fulfillment & Traceability
export const getFulfillmentOrders = (params?: { status?: string; customer_id?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/fulfillment/orders${query ? `?${query}` : ''}`);
};
export const createDispatch = (data: any) => apiRequest<any>('/fulfillment/dispatches', { method: 'POST', body: JSON.stringify(data) });
export const getDispatches = () => apiRequest<any[]>('/fulfillment/dispatches');
export const getBatchTraceability = (batchNo: string) => apiRequest<any>(`/traceability/batch/${encodeURIComponent(batchNo)}`);

// 8. GST Invoicing & Accounting
export const getInvoices = (params?: { status?: string; customer_id?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/invoicing/invoices${query ? `?${query}` : ''}`);
};
export const getTaxSummary = () => apiRequest<any>('/invoicing/summary');
export const createInvoice = (data: any) => apiRequest<any>('/invoicing/invoices', { method: 'POST', body: JSON.stringify(data) });
export const getPayments = () => apiRequest<any[]>('/invoicing/payments');
export const recordPayment = (data: any) => apiRequest<any>('/invoicing/payments', { method: 'POST', body: JSON.stringify(data) });
export const getCreditNotes = () => apiRequest<any[]>('/invoicing/credit-notes');

// 9. Reports & Analytics
export const getReportsAnalytics = (params?: { plant?: string; status?: string; range?: string; dateFilter?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any>(`/reports/analytics${query ? `?${query}` : ''}`);
};

// 10. Procurement
export const getPurchaseOrders = (params?: { status?: string; supplier_id?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/procurement/purchase-orders${query ? `?${query}` : ''}`);
};
export const createPurchaseOrder = (data: any) => apiRequest<any>('/procurement/purchase-orders', { method: 'POST', body: JSON.stringify(data) });
export const receiveGoods = (id: string) => apiRequest<any>(`/procurement/purchase-orders/${id}/receive`, { method: 'POST' });
export const getSuppliers = () => apiRequest<any[]>('/procurement/suppliers');
export const addSupplier = (data: any) => apiRequest<any>('/procurement/suppliers', { method: 'POST', body: JSON.stringify(data) });
export const getSupplierInvoices = () => apiRequest<any[]>('/procurement/invoices');

// 11. Admin, Users, RBAC, Audit & Integrations
export const getAuditLogs = (params?: { 
  search?: string; 
  module?: string; 
  action?: string; 
  user?: string; 
  severity?: string; 
  page?: number; 
  limit?: number; 
}) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<{ logs: any[]; total: number; page: number; limit: number; totalPages: number }>(`/admin/audit-logs${query ? `?${query}` : ''}`);
};
export const getAuditLogById = (id: string) => apiRequest<any>(`/admin/audit-logs/${id}`);
export const exportAuditLogsUrl = (params?: { search?: string; module?: string; action?: string; user?: string; severity?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return `/api/admin/audit-logs/export${query ? `?${query}` : ''}`;
};

export const getIntegrations = (category?: string) => {
  const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
  return apiRequest<any[]>(`/admin/integrations${query}`);
};
export const getIntegrationById = (id: string) => apiRequest<any>(`/admin/integrations/${id}`);
export const updateIntegration = (id: string, data: any) => apiRequest<any>(`/admin/integrations/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const toggleIntegration = (id: string) => apiRequest<any>(`/admin/integrations/${id}/toggle`, { method: 'POST' });
export const testIntegration = (id: string) => apiRequest<any>(`/admin/integrations/${id}/test`, { method: 'POST' });
export const sendTestEmail = (recipient?: string) => apiRequest<any>('/admin/integrations/email/send-test', { method: 'POST', body: JSON.stringify({ recipient }) });

export const getNotificationPreferences = (channel?: string) => {
  const query = channel ? `?channel=${encodeURIComponent(channel)}` : '';
  return apiRequest<any[]>(`/admin/notifications${query}`);
};
export const updateNotificationPreference = (id: string, is_enabled: boolean) => 
  apiRequest<any>(`/admin/notifications/${id}`, { method: 'PUT', body: JSON.stringify({ is_enabled }) });

export const getSystemSettings = () => apiRequest<any>('/admin/settings');
export const updateSystemSetting = (key: string, value: string) => apiRequest<any>('/admin/settings', { method: 'POST', body: JSON.stringify({ key, value }) });

export const getUsers = (params?: { search?: string; role?: string; status?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/admin/users${query ? `?${query}` : ''}`);
};
export const addUser = (data: any) => apiRequest<any>('/admin/users', { method: 'POST', body: JSON.stringify(data) });
export const updateUser = (id: string, data: any) => apiRequest<any>(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteUser = (id: string) => apiRequest<any>(`/admin/users/${id}`, { method: 'DELETE' });
export const resetUserPassword = (id: string, password?: string) => apiRequest<any>(`/admin/users/${id}/reset-password`, { method: 'POST', body: JSON.stringify({ password }) });

export const getRoles = () => apiRequest<any[]>('/admin/roles');
export const getRoleUsers = (roleId: string) => apiRequest<any[]>(`/admin/roles/${roleId}/users`);
export const createRole = (data: any) => apiRequest<any>('/admin/roles', { method: 'POST', body: JSON.stringify(data) });
export const updateRolePermissions = (roleId: string, permissions: any[]) => apiRequest<any>(`/admin/roles/${roleId}/permissions`, { method: 'PUT', body: JSON.stringify({ permissions }) });

// User Profile & Password Change
export const updateProfile = (data: { fullName: string; email: string; phone?: string }) => 
  apiRequest<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(data) });
export const changePassword = (data: { currentPassword: string; newPassword: string; confirmPassword: string }) => 
  apiRequest<any>('/auth/change-password', { method: 'POST', body: JSON.stringify(data) });

// 12. Quality
export const getInspections = (params?: { status?: string; search?: string }) => {
  const query = new URLSearchParams(params as any).toString();
  return apiRequest<any[]>(`/quality/inspections${query ? `?${query}` : ''}`);
};
export const createInspection = (data: any) => apiRequest<any>('/quality/inspections', { method: 'POST', body: JSON.stringify(data) });
export const releaseQualityHold = (batchNo: string, data: any) => apiRequest<any>(`/quality/release-hold/${encodeURIComponent(batchNo)}`, { method: 'PATCH', body: JSON.stringify(data) });

// 13. Global Search
export interface GlobalSearchResult {
  modules: Array<{ key: string; title: string; section: string; icon: string; keywords: string }>;
  products: Array<{ id: string; sku: string; name: string; category: string; current_stock: number; unit: string; selling_price: number }>;
  materials: Array<{ id: string; material_code: string; material_name: string; type: string; current_stock: number; unit: string; status: string }>;
  workOrders: Array<{ id: string; wo_number: string; product_name: string; planned_qty: number; status: string; planned_start?: string }>;
  customers: Array<{ id: string; customer_code: string; customer_name: string; contact_person: string; city: string; state: string; phone?: string }>;
  invoices: Array<{ id: string; invoice_number: string; customer_name: string; total_amount: number; payment_status: string; invoice_date: string }>;
  machines: Array<{ id: string; machine_code: string; machine_name: string; type: string; status: string; utilization_pct?: number }>;
  users: Array<{ id: string; username: string; full_name: string; email: string; role: string; is_active: number }>;
}

export const globalSearch = (query: string) => 
  apiRequest<GlobalSearchResult>(`/search?q=${encodeURIComponent(query)}`);
