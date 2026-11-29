import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Users, 
  FileCheck, 
  ShoppingCart, 
  Tag, 
  Check, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  getCustomers, 
  addCustomer, 
  getQuotations, 
  createQuotation, 
  approveQuotation, 
  getPricingAgreements,
  getFinishedGoods 
} from '../../../api/client';
import { Customer, Quotation, Product } from '../../../types/erp';

export const CrmView: React.FC<{ globalSearch?: string }> = ({ globalSearch }) => {
  const [activeSubTab, setActiveSubTab] = useState<'customers' | 'quotations' | 'pricing'>('customers');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [pricingAgreements, setPricingAgreements] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);

  // Modals
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isCreateQuoteOpen, setIsCreateQuoteOpen] = useState(false);

  // Form states
  const [newCust, setNewCust] = useState({
    customer_name: '',
    contact_person: '',
    phone: '',
    email: '',
    gstin: '',
    city: 'Kolhapur',
    state: 'Maharashtra',
    address: ''
  });

  const [newQuote, setNewQuote] = useState({
    customer_id: '',
    product_id: '',
    quantity: '50000',
    rate: '1.20'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [cRes, qRes, paRes, pRes] = await Promise.all([
        getCustomers({ status: statusFilter, search }),
        getQuotations(),
        getPricingAgreements(),
        getFinishedGoods()
      ]);
      setCustomers(cRes);
      setQuotations(qRes);
      setPricingAgreements(paRes);
      setProducts(pRes);
    } catch (err) {
      console.error('Failed to load CRM data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, search]);

  // Client-side instant reactive filtering
  const filteredCustomers = customers.filter((c) => {
    const matchesSearch = !search ||
      c.customer_code?.toLowerCase().includes(search.toLowerCase()) ||
      c.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.contact_person?.toLowerCase().includes(search.toLowerCase()) ||
      c.gstin?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredQuotations = quotations.filter((q) => {
    const matchesSearch = !search ||
      q.quote_number?.toLowerCase().includes(search.toLowerCase()) ||
      q.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      q.product_name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredPricingAgreements = pricingAgreements.filter((pa) => {
    return !search ||
      pa.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      pa.product_name?.toLowerCase().includes(search.toLowerCase());
  });

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addCustomer(newCust);
      setIsAddCustomerOpen(false);
      setNewCust({
        customer_name: '',
        contact_person: '',
        phone: '',
        email: '',
        gstin: '',
        city: 'Kolhapur',
        state: 'Maharashtra',
        address: ''
      });
      loadData();
    } catch (err: any) {
      alert(`Error creating customer: ${err.message}`);
    }
  };

  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createQuotation(newQuote);
      setIsCreateQuoteOpen(false);
      setNewQuote({
        customer_id: '',
        product_id: '',
        quantity: '50000',
        rate: '1.20'
      });
      loadData();
    } catch (err: any) {
      alert(`Error creating quotation: ${err.message}`);
    }
  };

  const handleApproveQuote = async (id: string) => {
    try {
      await approveQuotation(id, true);
      alert('Quotation approved! Confirmed Sales Order created automatically.');
      loadData();
    } catch (err: any) {
      alert(`Error approving quotation: ${err.message}`);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] gap-2.5">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'customers', label: 'Customers' },
            { id: 'quotations', label: 'Quotations' },
            { id: 'pricing', label: 'Pricing Agreements' },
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
            onClick={() => setIsCreateQuoteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5E5E3] rounded-md bg-white text-neutral-700 hover:bg-[#FAFAF9] transition-colors shadow-2xs cursor-pointer"
          >
            <FileCheck className="w-3.5 h-3.5 text-neutral-500" />
            <span>Create Quotation</span>
          </button>
          <button
            onClick={() => setIsAddCustomerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Customer</span>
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
              placeholder="Search customer name, contact or GSTIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAFAF9] border border-[#E5E5E3] rounded-md text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>
      </div>

      {/* 3. Main Customers Table */}
      {activeSubTab === 'customers' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Customer ID</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Contact Person</th>
                <th className="py-3 px-4">GSTIN</th>
                <th className="py-3 px-4">State</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-500">
                    No customers found matching the selected status or search.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{c.customer_code}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{c.customer_name}</td>
                  <td className="py-3 px-4 text-neutral-700">{c.contact_person}</td>
                  <td className="py-3 px-4 font-mono text-neutral-600">{c.gstin}</td>
                  <td className="py-3 px-4 text-neutral-600">{c.state}</td>
                  <td className="py-3 px-4 text-center">
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      )}

      {/* Quotations Tab */}
      {activeSubTab === 'quotations' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Commercial Quotations & Price Proposals</h3>
              <p className="text-[11px] text-neutral-500">Active client rate quotes, MOQ terms, and one-click conversion to sales orders</p>
            </div>
            <button
              onClick={() => setIsCreateQuoteOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Create Quotation</span>
            </button>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Quote No.</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 text-right">Offered Rate</th>
                <th className="py-3 px-4">Quoted Date</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredQuotations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No quotations found matching the current search.
                  </td>
                </tr>
              ) : (
                filteredQuotations.map((q) => (
                  <tr key={q.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{q.quote_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{q.customer_name}</td>
                    <td className="py-3 px-4 text-neutral-700">{q.product_name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">₹ {q.rate.toFixed(2)}</td>
                    <td className="py-3 px-4 text-neutral-600">{q.quote_date}</td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={q.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      {q.status === 'Pending' ? (
                        <button
                          onClick={() => handleApproveQuote(q.id)}
                          className="px-2.5 py-1 text-[11px] font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors"
                        >
                          Approve & Convert
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#2D5A27] font-medium flex items-center justify-end gap-1">
                          <Check className="w-3.5 h-3.5" /> Converted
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

      {/* Pricing Agreements Tab */}
      {activeSubTab === 'pricing' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 text-right">Agreed Rate (₹)</th>
                <th className="py-3 px-4 text-right">Min Order Qty</th>
                <th className="py-3 px-4">Effective Date</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Authorized By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {pricingAgreements.map((pa) => (
                <tr key={pa.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-semibold text-neutral-900">{pa.customer_name}</td>
                  <td className="py-3 px-4 text-neutral-700">{pa.product_name}</td>
                  <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">₹ {pa.agreed_rate.toFixed(2)}</td>
                  <td className="py-3 px-4 font-mono text-neutral-700 text-right">{pa.min_order_qty.toLocaleString('en-IN')} pcs</td>
                  <td className="py-3 px-4 text-neutral-600">{pa.effective_date}</td>
                  <td className="py-3 px-4 text-neutral-600">{pa.expiry_date}</td>
                  <td className="py-3 px-4 text-neutral-600 font-medium">{pa.approved_by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Bottom Panel: Recent Quotations matching reference */}
      <div className="bg-white rounded-lg border border-[#E5E5E3] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-neutral-900">Recent Quotations</h2>
          <span className="text-xs text-neutral-500 font-medium">Customer Price Proposals & Negotiation Records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 bg-[#FAFAF9]">
                <th className="py-2.5 px-3">Quote ID</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Product</th>
                <th className="py-2.5 px-3 text-right">Rate</th>
                <th className="py-2.5 px-3">Quoted Date</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {quotations.map((q) => (
                <tr key={q.id} className="hover:bg-[#FAFAF9]">
                  <td className="py-2.5 px-3 font-mono font-medium text-neutral-900">{q.quote_number}</td>
                  <td className="py-2.5 px-3 font-semibold text-neutral-900">{q.customer_name}</td>
                  <td className="py-2.5 px-3 text-neutral-700">{q.product_name}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-neutral-900 text-right">₹ {q.rate.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-neutral-500">{q.quote_date}</td>
                  <td className="py-2.5 px-3 text-center">
                    <StatusBadge status={q.status} />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {q.status === 'Pending' ? (
                      <button
                        onClick={() => handleApproveQuote(q.id)}
                        className="px-2 py-0.5 text-[11px] font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors"
                      >
                        Approve & Convert
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#2D5A27] font-medium flex items-center justify-end gap-1">
                        <Check className="w-3.5 h-3.5" /> Converted
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Customer */}
      <Modal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        title="Add Customer Account"
        subtitle="Register new B2B client profile, billing GSTIN, and commercial dispatch address"
      >
        <form onSubmit={handleAddCustomer} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Company / Entity Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Kolhapur Agro Products"
                value={newCust.customer_name}
                onChange={(e) => setNewCust({ ...newCust, customer_name: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Contact Person *</label>
              <input
                type="text"
                required
                placeholder="e.g. Nilesh More"
                value={newCust.contact_person}
                onChange={(e) => setNewCust({ ...newCust, contact_person: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">GSTIN Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. 27AABCK9901M1Z5"
                value={newCust.gstin}
                onChange={(e) => setNewCust({ ...newCust, gstin: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">State *</label>
              <input
                type="text"
                required
                value={newCust.state}
                onChange={(e) => setNewCust({ ...newCust, state: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Phone</label>
              <input
                type="text"
                placeholder="+91 98220 ..."
                value={newCust.phone}
                onChange={(e) => setNewCust({ ...newCust, phone: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Email</label>
              <input
                type="email"
                placeholder="orders@company.com"
                value={newCust.email}
                onChange={(e) => setNewCust({ ...newCust, email: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Address / Plant Location</label>
            <input
              type="text"
              placeholder="e.g. Plot 12, Industrial Area, Kolhapur"
              value={newCust.address}
              onChange={(e) => setNewCust({ ...newCust, address: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            />
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddCustomerOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Save Customer
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Create Quotation */}
      <Modal
        isOpen={isCreateQuoteOpen}
        onClose={() => setIsCreateQuoteOpen(false)}
        title="Create Price Quotation"
        subtitle="Generate commercial price quotation with unit volume tiered pricing"
      >
        <form onSubmit={handleCreateQuote} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Select Customer *</label>
            <select
              required
              value={newQuote.customer_id}
              onChange={(e) => setNewQuote({ ...newQuote, customer_id: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.customer_name} ({c.customer_code})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Select Product *</label>
            <select
              required
              value={newQuote.product_id}
              onChange={(e) => setNewQuote({ ...newQuote, product_id: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            >
              <option value="">-- Choose Product --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Quantity (pcs) *</label>
              <input
                type="number"
                required
                value={newQuote.quantity}
                onChange={(e) => setNewQuote({ ...newQuote, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Quoted Rate (₹/pc) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={newQuote.rate}
                onChange={(e) => setNewQuote({ ...newQuote, rate: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3] text-xs text-neutral-700 flex justify-between items-center">
            <span>Estimated Total (excl. GST):</span>
            <span className="font-mono font-bold text-neutral-900 text-sm">
              ₹ {(Number(newQuote.quantity || 0) * Number(newQuote.rate || 0)).toLocaleString('en-IN')}
            </span>
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreateQuoteOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Submit Quotation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
