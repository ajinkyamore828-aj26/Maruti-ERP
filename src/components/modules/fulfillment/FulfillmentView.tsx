import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Truck, 
  GitCommit, 
  PackageCheck, 
  ShieldCheck, 
  Layers, 
  FileText, 
  Check, 
  Calendar,
  ArrowRight,
  ExternalLink,
  AlertTriangle
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  getFulfillmentOrders, 
  createDispatch, 
  getDispatches, 
  getBatchTraceability,
  getCustomers 
} from '../../../api/client';
import { SalesOrder, Customer } from '../../../types/erp';

interface FulfillmentViewProps {
  globalSearch?: string;
}

export const FulfillmentView: React.FC<FulfillmentViewProps> = ({ globalSearch }) => {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'traceability' | 'packing' | 'dispatch'>('orders');
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [customerFilter, setCustomerFilter] = useState('All Customers');
  const [search, setSearch] = useState('');

  // Sync with global header search
  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);

  // Traceability search state
  const [batchSearchInput, setBatchSearchInput] = useState('B-0017');
  const [searchedBatch, setSearchedBatch] = useState<any>(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState('');

  // Modals
  const [isNewShipmentOpen, setIsNewShipmentOpen] = useState(false);

  // New Shipment form
  const [newShipment, setNewShipment] = useState({
    sales_order_id: '',
    batch_id: '',
    quantity: '20000',
    transporter_name: 'Balaji Logistics',
    vehicle_number: 'MH 12 AB 1234',
    eway_bill_number: '125434678912',
    driver_phone: '+91 94220 88991'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [oRes, cRes, dRes] = await Promise.all([
        getFulfillmentOrders({ status: statusFilter, customer_id: customerFilter, search }),
        getCustomers(),
        getDispatches()
      ]);
      setOrders(oRes);
      setCustomers(cRes);
      setDispatches(dRes);

      // Trigger default batch lookup for B-0017
      handleLookupBatch('B-0017');
    } catch (err) {
      console.error('Failed to load fulfillment data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, customerFilter, search]);

  // Client-side instant reactive filtering
  const filteredOrders = orders.filter((o) => {
    const matchesSearch = !search ||
      o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      o.product_name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || o.status === statusFilter;
    const matchesCustomer = customerFilter === 'All Customers' || o.customer_id === customerFilter;
    return matchesSearch && matchesStatus && matchesCustomer;
  });

  const filteredDispatches = dispatches.filter((d) => {
    const matchesSearch = !search ||
      d.challan_number?.toLowerCase().includes(search.toLowerCase()) ||
      d.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      d.vehicle_number?.toLowerCase().includes(search.toLowerCase());
    const matchesCustomer = customerFilter === 'All Customers' || d.customer_id === customerFilter;
    return matchesSearch && matchesCustomer;
  });

  const handleLookupBatch = async (batchNoToLookup?: string) => {
    const target = batchNoToLookup || batchSearchInput;
    if (!target) return;
    try {
      setBatchLoading(true);
      setBatchError('');
      const res = await getBatchTraceability(target);
      setSearchedBatch(res);
    } catch (err: any) {
      setBatchError(err.message || 'Batch not found in production registry');
      setSearchedBatch(null);
    } finally {
      setBatchLoading(false);
    }
  };

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createDispatch(newShipment);
      setIsNewShipmentOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error creating shipment: ${err.message}`);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] gap-2.5">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'orders', label: 'Orders' },
            { id: 'traceability', label: 'Batch Traceability' },
            { id: 'packing', label: 'Packing' },
            { id: 'dispatch', label: 'Dispatch' },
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

        <button
          onClick={() => setIsNewShipmentOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-2xs mb-2 self-start sm:self-auto shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ New Shipment</span>
        </button>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search order number or customer..."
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
            <option>Confirmed</option>
            <option>In Production</option>
            <option>Quality Check</option>
            <option>Packed</option>
            <option>Dispatched</option>
          </select>

          <select
            value={customerFilter}
            onChange={(e) => setCustomerFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option>All Customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.customer_name}</option>
            ))}
          </select>

          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
        </div>
      </div>

      {/* 3. Orders Table */}
      {activeSubTab === 'orders' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Order No.</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 text-right">Qty</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-500">
                    No orders found matching the selected customer or status.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{order.order_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{order.customer_name}</td>
                    <td className="py-3 px-4 text-neutral-700">{order.product_name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                      {order.quantity.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      {order.status !== 'Dispatched' ? (
                        <button
                          onClick={() => {
                            setNewShipment((prev) => ({ ...prev, sales_order_id: order.id, quantity: String(order.quantity) }));
                            setIsNewShipmentOpen(true);
                          }}
                          className="px-2.5 py-1 text-[11px] font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors"
                        >
                          Ship Order
                        </button>
                      ) : (
                        <span className="text-[11px] text-neutral-400 font-medium">Dispatched</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Packing Tab */}
      {activeSubTab === 'packing' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Order No.</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 text-right">Qty</th>
                <th className="py-3 px-4 text-center">Packing Stage</th>
                <th className="py-3 px-4">Delivery Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredOrders.filter(o => o.status === 'In Production' || o.status === 'Quality Check' || o.status === 'Packed').length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-500">
                    No orders currently in the packing staging area.
                  </td>
                </tr>
              ) : (
                filteredOrders.filter(o => o.status === 'In Production' || o.status === 'Quality Check' || o.status === 'Packed').map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{order.order_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{order.customer_name}</td>
                    <td className="py-3 px-4 text-neutral-700">{order.product_name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                      {order.quantity.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{order.requested_delivery_date || '25 Apr 2025'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Dispatch Challans Tab */}
      {activeSubTab === 'dispatch' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Challan No.</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4 text-right">Shipped Qty</th>
                <th className="py-3 px-4">Transporter</th>
                <th className="py-3 px-4">Vehicle No.</th>
                <th className="py-3 px-4">E-Way Bill</th>
                <th className="py-3 px-4 text-center">Dispatch Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredDispatches.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No dispatch challans found matching the customer.
                  </td>
                </tr>
              ) : (
                filteredDispatches.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{d.challan_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{d.customer_name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                      {d.quantity.toLocaleString('en-IN')} pcs
                    </td>
                    <td className="py-3 px-4 text-neutral-700">{d.transporter_name}</td>
                    <td className="py-3 px-4 font-mono text-neutral-600">{d.vehicle_number}</td>
                    <td className="py-3 px-4 font-mono text-neutral-900">{d.eway_bill_number}</td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={d.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Batch Traceability Tab */}
      {activeSubTab === 'traceability' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Batch Traceability Input Search */}
        <div className="lg:col-span-4 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <GitCommit className="w-4 h-4 text-neutral-900" />
              <h2 className="text-sm font-bold text-neutral-900">Batch Traceability</h2>
            </div>
            <p className="text-xs text-neutral-500 mb-4">
              Enter any manufacturing batch identifier for full forward and backward genealogy.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Enter Batch No.</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={batchSearchInput}
                    onChange={(e) => setBatchSearchInput(e.target.value)}
                    placeholder="e.g. B-0017, B-0015"
                    className="flex-1 px-3 py-1.5 text-xs font-mono border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
                  />
                  <button
                    onClick={() => handleLookupBatch()}
                    className="px-4 py-1.5 text-xs font-semibold bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors"
                  >
                    View
                  </button>
                </div>
              </div>

              {/* Quick suggestion pills */}
              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-[10px] text-neutral-400">Quick inspect:</span>
                <button
                  onClick={() => {
                    setBatchSearchInput('B-0017');
                    handleLookupBatch('B-0017');
                  }}
                  className="text-[10px] bg-[#F4F4F3] hover:bg-[#EAEAE8] text-neutral-700 font-mono px-2 py-0.5 rounded border border-[#E5E5E3]"
                >
                  B-0017 (Released)
                </button>
                <button
                  onClick={() => {
                    setBatchSearchInput('B-0015');
                    handleLookupBatch('B-0015');
                  }}
                  className="text-[10px] bg-[#FFF7E8] hover:bg-[#FEEBC8] text-[#8C5E14] font-mono px-2 py-0.5 rounded border border-[#F6E3B8]"
                >
                  B-0015 (Hold)
                </button>
              </div>

              {batchError && (
                <div className="p-2.5 bg-[#FDF0ED] text-[#9E3624] rounded border border-[#F4CCC4] text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{batchError}</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E5E3] text-[11px] text-neutral-500">
            <span>Verified ISO 9001:2015 Traceability Standard</span>
          </div>
        </div>

        {/* Batch Details & Bidirectional Genealogy Panel */}
        <div className="lg:col-span-8 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E3] mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-neutral-900">Batch Details:</h2>
                <span className="text-sm font-mono font-bold text-neutral-900">
                  {searchedBatch?.batch?.batch_number || 'B-0017'}
                </span>
                <StatusBadge status={searchedBatch?.batch?.status || 'Released'} />
              </div>
              <p className="text-xs text-neutral-500 mt-0.5">
                Product: <strong className="text-neutral-800">{searchedBatch?.batch?.product_name || '200ml Dahi Cup'}</strong> • Prod. Date: {searchedBatch?.batch?.prod_date || '18 Apr 2025'}
              </p>
            </div>

            <div className="text-right">
              <span className="block text-xs font-mono font-bold text-neutral-900">
                {searchedBatch?.batch?.produced_qty?.toLocaleString('en-IN') || '20,000'} pcs
              </span>
              <span className="text-[10px] text-neutral-500">
                Machine: {searchedBatch?.batch?.machine?.code || 'M-01'} ({searchedBatch?.batch?.machine?.name || 'Thermoforming'})
              </span>
            </div>
          </div>

          {/* Forward & Backward Genealogy Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {/* 1. Upstream Raw Materials */}
            <div className="p-3 bg-[#FAFAF9] rounded-lg border border-[#E5E5E3] space-y-2">
              <span className="text-[11px] font-bold text-neutral-700 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-neutral-600" />
                <span>1. Upstream Lots</span>
              </span>
              <div className="space-y-1.5">
                {searchedBatch?.upstream?.rawMaterialLots?.map((lot: any, idx: number) => (
                  <div key={idx} className="bg-white p-2 rounded border border-[#E5E5E3] text-[11px]">
                    <div className="font-semibold text-neutral-900">{lot.material_name}</div>
                    <div className="text-neutral-500 font-mono text-[10px]">{lot.lot_number}</div>
                    <div className="text-neutral-600 mt-0.5">Supplier: {lot.supplier_name}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Shop Floor & QC Pass */}
            <div className="p-3 bg-[#FAFAF9] rounded-lg border border-[#E5E5E3] space-y-2">
              <span className="text-[11px] font-bold text-neutral-700 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2D5A27]" />
                <span>2. QA Inspection</span>
              </span>
              <div className="bg-white p-2.5 rounded border border-[#E5E5E3] text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Wall Thickness:</span>
                  <span className="font-mono font-semibold text-neutral-800">0.48 mm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Drop Test:</span>
                  <span className="font-semibold text-[#2D5A27]">Passed</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Inspector:</span>
                  <span className="text-neutral-800">Priya Sharma</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#E5E5E3]">
                  <span className="text-neutral-500">Release Status:</span>
                  <span className="font-semibold text-[#2D5A27]">Released</span>
                </div>
              </div>
            </div>

            {/* 3. Downstream Dispatch & Invoice */}
            <div className="p-3 bg-[#FAFAF9] rounded-lg border border-[#E5E5E3] space-y-2">
              <span className="text-[11px] font-bold text-neutral-700 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-neutral-700" />
                <span>3. Customer Dispatch</span>
              </span>
              <div className="bg-white p-2.5 rounded border border-[#E5E5E3] text-[11px] space-y-1">
                <div className="font-semibold text-neutral-900">Shree Dairy, Kolhapur</div>
                <div className="text-neutral-600">Challan: <strong className="font-mono text-neutral-900">DC-0096</strong></div>
                <div className="text-neutral-500 text-[10px]">Logistics: Balaji Logistics (MH 12 AB 1234)</div>
                <div className="text-neutral-500 text-[10px]">E-Way Bill: 125434678912</div>
                <div className="pt-1 border-t border-[#E5E5E3] text-[#2D5A27] font-semibold text-[10px]">
                  Invoice: INV-2025-012 (Paid)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Modal: New Shipment */}
      <Modal
        isOpen={isNewShipmentOpen}
        onClose={() => setIsNewShipmentOpen(false)}
        title="Prepare Dispatch Shipment"
        subtitle="Generate delivery challan with assigned vehicle number and automated E-way bill reference"
      >
        <form onSubmit={handleCreateShipment} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Select Sales Order *</label>
            <select
              required
              value={newShipment.sales_order_id}
              onChange={(e) => setNewShipment({ ...newShipment, sales_order_id: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            >
              <option value="">-- Choose Order --</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.order_number} - {o.customer_name} ({o.quantity.toLocaleString('en-IN')} pcs {o.product_name})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Dispatch Quantity *</label>
              <input
                type="number"
                required
                value={newShipment.quantity}
                onChange={(e) => setNewShipment({ ...newShipment, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Transporter Name *</label>
              <input
                type="text"
                required
                value={newShipment.transporter_name}
                onChange={(e) => setNewShipment({ ...newShipment, transporter_name: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Vehicle Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. MH 12 AB 1234"
                value={newShipment.vehicle_number}
                onChange={(e) => setNewShipment({ ...newShipment, vehicle_number: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">E-Way Bill Number</label>
              <input
                type="text"
                value={newShipment.eway_bill_number}
                onChange={(e) => setNewShipment({ ...newShipment, eway_bill_number: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsNewShipmentOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Generate Challan & Ship
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
