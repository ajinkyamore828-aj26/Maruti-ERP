import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  ShoppingBag, 
  Truck, 
  CheckCircle2, 
  Clock, 
  PackageCheck,
  Building2,
  FileText
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  getPurchaseOrders, 
  createPurchaseOrder, 
  receiveGoods, 
  getSuppliers, 
  addSupplier, 
  getSupplierInvoices,
  getMaterials 
} from '../../../api/client';
import { PurchaseOrder, SupplierInvoice, RawMaterial } from '../../../types/erp';

interface ProcurementViewProps {
  globalSearch?: string;
}

export const ProcurementView: React.FC<ProcurementViewProps> = ({ globalSearch }) => {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'receipts' | 'suppliers'>('orders');
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [supplierInvoices, setSupplierInvoices] = useState<SupplierInvoice[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [supplierFilter, setSupplierFilter] = useState('All Suppliers');
  const [search, setSearch] = useState('');

  // Sync with global header search if provided
  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);

  // Modals
  const [isCreatePoOpen, setIsCreatePoOpen] = useState(false);
  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false);

  // Form states
  const [newPo, setNewPo] = useState({
    supplier_id: '',
    material_id: '',
    ordered_qty: '5000',
    unit_price: '95'
  });

  const [newSupplier, setNewSupplier] = useState({
    name: '',
    contact_person: '',
    phone: '',
    email: '',
    gstin: '',
    city: 'Kolhapur',
    state: 'Maharashtra',
    payment_terms: '30 Days Net'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [poRes, supRes, siRes, matRes] = await Promise.all([
        getPurchaseOrders({ status: statusFilter, supplier_id: supplierFilter, search }),
        getSuppliers(),
        getSupplierInvoices(),
        getMaterials()
      ]);
      setPurchaseOrders(poRes);
      setSuppliers(supRes);
      setSupplierInvoices(siRes);
      setMaterials(matRes);
    } catch (err) {
      console.error('Failed to load procurement data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, supplierFilter, search]);

  // Client-side instant reactive filtering
  const filteredPurchaseOrders = purchaseOrders.filter((po) => {
    const matchesSearch = !search ||
      po.po_number?.toLowerCase().includes(search.toLowerCase()) ||
      po.supplier_name?.toLowerCase().includes(search.toLowerCase()) ||
      po.material_name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || po.status === statusFilter;
    const matchesSupplier = supplierFilter === 'All Suppliers' || po.supplier_id === supplierFilter;
    return matchesSearch && matchesStatus && matchesSupplier;
  });

  const filteredSuppliers = suppliers.filter((s) => {
    const matchesSearch = !search ||
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.code?.toLowerCase().includes(search.toLowerCase()) ||
      s.city?.toLowerCase().includes(search.toLowerCase());
    const matchesSupplier = supplierFilter === 'All Suppliers' || s.id === supplierFilter;
    return matchesSearch && matchesSupplier;
  });

  const filteredSupplierInvoices = supplierInvoices.filter((inv) => {
    const matchesSearch = !search ||
      inv.invoice_number?.toLowerCase().includes(search.toLowerCase()) ||
      inv.supplier_name?.toLowerCase().includes(search.toLowerCase());
    const matchesSupplier = supplierFilter === 'All Suppliers' || inv.supplier_id === supplierFilter;
    return matchesSearch && matchesSupplier;
  });

  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPurchaseOrder(newPo);
      setIsCreatePoOpen(false);
      setNewPo({
        supplier_id: '',
        material_id: '',
        ordered_qty: '5000',
        unit_price: '95'
      });
      loadData();
    } catch (err: any) {
      alert(`Error creating purchase order: ${err.message}`);
    }
  };

  const handleReceiveGoods = async (poId: string) => {
    try {
      const res = await receiveGoods(poId);
      alert(`Goods received successfully! Created Material Lot ${res.lotNo} and updated raw material stock.`);
      loadData();
    } catch (err: any) {
      alert(`Error receiving goods: ${err.message}`);
    }
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addSupplier(newSupplier);
      setIsAddSupplierOpen(false);
      setNewSupplier({
        name: '',
        contact_person: '',
        phone: '',
        email: '',
        gstin: '',
        city: 'Kolhapur',
        state: 'Maharashtra',
        payment_terms: '30 Days Net'
      });
      loadData();
    } catch (err: any) {
      alert(`Error adding supplier: ${err.message}`);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] gap-2.5">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'orders', label: 'Purchase Orders' },
            { id: 'receipts', label: 'Goods Receipt' },
            { id: 'suppliers', label: 'Suppliers' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
                activeSubTab === tab.id
                  ? 'border-[#181B1F] text-[#181B1F]'
                  : 'border-transparent text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-2 self-start sm:self-auto shrink-0 flex-wrap">
          <button
            onClick={() => setIsAddSupplierOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5E5E3] rounded-md bg-white text-neutral-700 hover:bg-[#FAFAF9] transition-colors shadow-2xs cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-neutral-500" />
            <span>Add Supplier</span>
          </button>
          <button
            onClick={() => setIsCreatePoOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Create PO</span>
          </button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search PO number or supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAFAF9] border border-[#E5E5E3] rounded-md text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option>All Status</option>
            <option>Pending</option>
            <option>In Transit</option>
            <option>Received</option>
          </select>

          <select
            value={supplierFilter}
            onChange={(e) => setSupplierFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option>All Suppliers</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
        </div>
      </div>

      {/* 3. Purchase Orders Table */}
      {activeSubTab === 'orders' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">PO No.</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Material</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredPurchaseOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No purchase orders found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredPurchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{po.po_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{po.supplier_name}</td>
                    <td className="py-3 px-4 text-neutral-700">{po.material_name || 'Polymer Resin'}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                      ₹ {po.total_amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={po.status} />
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{po.order_date}</td>
                    <td className="py-3 px-4 text-right">
                      {po.status !== 'Received' ? (
                        <button
                          onClick={() => handleReceiveGoods(po.id)}
                          className="px-2.5 py-1 text-[11px] font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors"
                        >
                          Receive Goods
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#2D5A27] font-semibold flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Received
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Goods Receipt / Inward Consignments Tab */}
      {activeSubTab === 'receipts' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">PO Ref</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Material Consignment</th>
                <th className="py-3 px-4 text-right">Value (₹)</th>
                <th className="py-3 px-4 text-center">Inward Status</th>
                <th className="py-3 px-4">Receipt Date</th>
                <th className="py-3 px-4">Received By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredPurchaseOrders.filter(po => po.status === 'Received').length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No received goods consignments match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredPurchaseOrders.filter(po => po.status === 'Received').map((po) => (
                  <tr key={po.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{po.po_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{po.supplier_name}</td>
                    <td className="py-3 px-4 text-neutral-700">{po.material_name || 'Polymer Granules'}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                      ₹ {po.total_amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D5A27] bg-[#EDF5ED] px-2 py-0.5 rounded border border-[#D0E2CE]">
                        <CheckCircle2 className="w-3 h-3 text-[#2D5A27]" />
                        Inward Cleared
                      </span>
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{po.order_date}</td>
                    <td className="py-3 px-4 text-neutral-600">{po.created_by || 'Sanjay Koli'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Suppliers Directory Tab */}
      {activeSubTab === 'suppliers' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Supplier Name</th>
                <th className="py-3 px-4">Contact Person</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">GSTIN</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Payment Terms</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No suppliers found matching the filter.
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{s.code}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{s.name}</td>
                    <td className="py-3 px-4 text-neutral-700">{s.contact_person}</td>
                    <td className="py-3 px-4 text-neutral-600">{s.phone}</td>
                    <td className="py-3 px-4 font-mono text-neutral-600">{s.gstin}</td>
                    <td className="py-3 px-4 text-neutral-600">{s.city}</td>
                    <td className="py-3 px-4 text-neutral-500">{s.payment_terms}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Bottom Panel: Recent Supplier Invoices matching reference */}
      {activeSubTab === 'orders' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-neutral-900">Recent Supplier Invoices</h2>
            <span className="text-xs text-neutral-500 font-medium">Inward Bill Verification & Payment Settlement</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 bg-[#FAFAF9]">
                  <th className="py-2.5 px-3">Invoice No.</th>
                  <th className="py-2.5 px-3">Supplier</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3]">
                {filteredSupplierInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-neutral-500">
                      No supplier invoices found matching the selected supplier.
                    </td>
                  </tr>
                ) : (
                  filteredSupplierInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#FAFAF9]">
                    <td className="py-2.5 px-3 font-mono font-medium text-neutral-900">{inv.invoice_number}</td>
                    <td className="py-2.5 px-3 font-semibold text-neutral-900">{inv.supplier_name}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-neutral-900 text-right">
                      ₹ {inv.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-2.5 px-3 text-neutral-500">{inv.invoice_date}</td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Create Purchase Order */}
      <Modal
        isOpen={isCreatePoOpen}
        onClose={() => setIsCreatePoOpen(false)}
        title="Create Purchase Order"
        subtitle="Issue official PO for raw material procurement with approved pricing"
      >
        <form onSubmit={handleCreatePo} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Select Supplier *</label>
            <select
              required
              value={newPo.supplier_id}
              onChange={(e) => setNewPo({ ...newPo, supplier_id: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            >
              <option value="">-- Choose Supplier --</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.city})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Select Raw Material *</label>
            <select
              required
              value={newPo.material_id}
              onChange={(e) => {
                const mat = materials.find((m) => m.id === e.target.value);
                setNewPo({
                  ...newPo,
                  material_id: e.target.value,
                  unit_price: mat ? String(mat.unit_price) : newPo.unit_price
                });
              }}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            >
              <option value="">-- Choose Raw Material --</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.material_code} - {m.material_name} (Current: {m.current_stock} {m.unit})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Ordered Quantity *</label>
              <input
                type="number"
                required
                value={newPo.ordered_qty}
                onChange={(e) => setNewPo({ ...newPo, ordered_qty: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Unit Rate (₹) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={newPo.unit_price}
                onChange={(e) => setNewPo({ ...newPo, unit_price: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3] flex justify-between items-center text-xs">
            <span className="text-neutral-600">Total Purchase Value:</span>
            <span className="font-mono font-bold text-neutral-900 text-sm">
              ₹ {(Number(newPo.ordered_qty || 0) * Number(newPo.unit_price || 0)).toLocaleString('en-IN')}
            </span>
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreatePoOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Release PO
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Supplier */}
      <Modal
        isOpen={isAddSupplierOpen}
        onClose={() => setIsAddSupplierOpen(false)}
        title="Add Vendor / Supplier"
        subtitle="Register polymer manufacturer, masterbatch compounder, or packaging carton supplier"
      >
        <form onSubmit={handleAddSupplier} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Supplier Company Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Indian Petrochem Corp"
                value={newSupplier.name}
                onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Contact Person *</label>
              <input
                type="text"
                required
                placeholder="e.g. Rajesh Verma"
                value={newSupplier.contact_person}
                onChange={(e) => setNewSupplier({ ...newSupplier, contact_person: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">GSTIN</label>
              <input
                type="text"
                placeholder="e.g. 27AAACI1234F1Z9"
                value={newSupplier.gstin}
                onChange={(e) => setNewSupplier({ ...newSupplier, gstin: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">City</label>
              <input
                type="text"
                value={newSupplier.city}
                onChange={(e) => setNewSupplier({ ...newSupplier, city: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddSupplierOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Save Supplier
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
