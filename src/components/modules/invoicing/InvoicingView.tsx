import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Receipt, 
  CreditCard, 
  FileText, 
  DollarSign, 
  Truck, 
  CheckCircle2, 
  Printer, 
  Eye,
  AlertCircle
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  getInvoices, 
  getTaxSummary, 
  getPayments, 
  getCreditNotes, 
  createInvoice, 
  recordPayment, 
  getCustomers 
} from '../../../api/client';
import { Invoice, Payment, Customer } from '../../../types/erp';

export const InvoicingView: React.FC<{ globalSearch?: string }> = ({ globalSearch }) => {
  const [activeSubTab, setActiveSubTab] = useState<'invoices' | 'payments' | 'creditNotes' | 'gst'>('invoices');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [creditNotes, setCreditNotes] = useState<any[]>([]);
  const [taxSummary, setTaxSummary] = useState<any>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [customerFilter, setCustomerFilter] = useState('All Customers');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);

  // Modals
  const [isCreateInvoiceOpen, setIsCreateInvoiceOpen] = useState(false);
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);

  // Form states
  const [newInvoice, setNewInvoice] = useState({
    customer_id: '',
    taxable_value: '100000',
    is_interstate: false
  });

  const [newPayment, setNewPayment] = useState({
    invoice_id: '',
    amount: '',
    payment_mode: 'RTGS',
    reference_number: '',
    notes: 'Direct RTGS settlement'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [invRes, taxRes, payRes, cRes, cnRes] = await Promise.all([
        getInvoices({ status: statusFilter, customer_id: customerFilter, search }),
        getTaxSummary(),
        getPayments(),
        getCustomers(),
        getCreditNotes()
      ]);
      setInvoices(invRes || []);
      setTaxSummary(taxRes);
      setPayments(payRes || []);
      setCustomers(cRes || []);
      setCreditNotes(cnRes || []);
    } catch (err) {
      console.error('Failed to load invoicing data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, customerFilter, search]);

  // Client-side instant reactive filtering
  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch = !search ||
      inv.invoice_number?.toLowerCase().includes(search.toLowerCase()) ||
      inv.customer_name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || inv.payment_status === statusFilter;
    const matchesCustomer = customerFilter === 'All Customers' || inv.customer_id === customerFilter;
    return matchesSearch && matchesStatus && matchesCustomer;
  });

  const filteredPayments = payments.filter((pay) => {
    const matchesSearch = !search ||
      pay.invoice_number?.toLowerCase().includes(search.toLowerCase()) ||
      pay.customer_name?.toLowerCase().includes(search.toLowerCase());
    const matchesCustomer = customerFilter === 'All Customers' || pay.customer_id === customerFilter;
    return matchesSearch && matchesCustomer;
  });

  const filteredCreditNotes = creditNotes.filter((cn) => {
    const matchesSearch = !search ||
      cn.cn_number?.toLowerCase().includes(search.toLowerCase()) ||
      cn.invoice_number?.toLowerCase().includes(search.toLowerCase()) ||
      cn.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
      cn.reason?.toLowerCase().includes(search.toLowerCase());
    const customerObj = customers.find((c) => c.id === customerFilter);
    const matchesCustomer = customerFilter === 'All Customers' || !customerObj || cn.customer_name === customerObj.customer_name;
    return matchesSearch && matchesCustomer;
  });

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInvoice(newInvoice);
      setIsCreateInvoiceOpen(false);
      setNewInvoice({ customer_id: '', taxable_value: '100000', is_interstate: false });
      loadData();
    } catch (err: any) {
      alert(`Error creating invoice: ${err.message}`);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await recordPayment(newPayment);
      setIsRecordPaymentOpen(false);
      setNewPayment({
        invoice_id: '',
        amount: '',
        payment_mode: 'RTGS',
        reference_number: '',
        notes: 'Direct RTGS settlement'
      });
      loadData();
    } catch (err: any) {
      alert(`Error recording payment: ${err.message}`);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] gap-2.5">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'invoices', label: 'Invoices' },
            { id: 'payments', label: 'Payments' },
            { id: 'creditNotes', label: 'Credit Notes' },
            { id: 'gst', label: 'GST Details' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
                activeSubTab === tab.id
                  ? 'border-[#181B1F] text-[#181B1F]'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-2 self-start sm:self-auto shrink-0 flex-wrap">
          <button
            onClick={() => setIsRecordPaymentOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5E5E3] rounded-md bg-white text-neutral-700 hover:bg-[#FAFAF9] transition-colors shadow-2xs cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5 text-neutral-500" />
            <span>Record Payment</span>
          </button>
          <button
            onClick={() => setIsCreateInvoiceOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Create Invoice</span>
          </button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search invoice number or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAFAF9] border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-700 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option>All Status</option>
            <option>Paid</option>
            <option>Pending</option>
            <option>Overdue</option>
          </select>

          <select
            value={customerFilter}
            onChange={(e) => setCustomerFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-700 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option>All Customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.customer_name}</option>
            ))}
          </select>

          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
        </div>
      </div>

      {/* 3. Main Data Table conditional on activeSubTab */}
      {activeSubTab === 'invoices' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-2xs">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Invoice No.</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-500">
                    No tax invoices found matching the selected customer or status.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{inv.invoice_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{inv.customer_name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                      ₹ {inv.total_amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={inv.payment_status} />
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{inv.invoice_date}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setPreviewInvoice(inv)}
                        className="p-1 rounded text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors inline-flex items-center gap-1 text-[11px] cursor-pointer"
                        title="View Tax Invoice"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Payments Tab */}
      {activeSubTab === 'payments' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-2xs">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Payment Collection Register</h3>
              <p className="text-[11px] text-neutral-500">Bank settlements, RTGS/NEFT transaction references and clearances</p>
            </div>
            <button
              onClick={() => setIsRecordPaymentOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors shadow-2xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record New Payment</span>
            </button>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Receipt Ref</th>
                <th className="py-3 px-4">Invoice No.</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Payment Mode</th>
                <th className="py-3 px-4">Transaction UTR / Ref</th>
                <th className="py-3 px-4 text-right">Amount Received</th>
                <th className="py-3 px-4">Settlement Date</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-neutral-500">
                    No payment records found matching the active filter.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{p.id}</td>
                    <td className="py-3 px-4 font-mono text-neutral-700">{p.invoice_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{p.customer_name}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-neutral-100 text-neutral-700 border border-neutral-200">
                        {p.payment_mode}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-600">{p.reference_number || '-'}</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-800 text-right">
                      ₹ {p.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{p.payment_date}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Settled
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Credit Notes Tab */}
      {activeSubTab === 'creditNotes' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-2xs">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Credit Notes & Adjustments</h3>
              <p className="text-[11px] text-neutral-500">Authorized transit damages, volume rebates, and HSN rate adjustments</p>
            </div>
            <span className="text-xs font-medium text-neutral-600 bg-white px-2.5 py-1 rounded border border-[#E5E5E3]">
              Active Notes: <strong className="text-neutral-900">{filteredCreditNotes.length}</strong>
            </span>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">CN Number</th>
                <th className="py-3 px-4">Original Invoice</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Reason / Particulars</th>
                <th className="py-3 px-4 text-right">Credit Value</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Approved By</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredCreditNotes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-neutral-500">
                    No credit notes found matching the selected customer or search criteria.
                  </td>
                </tr>
              ) : (
                filteredCreditNotes.map((cn) => (
                  <tr key={cn.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-rose-700">{cn.cn_number}</td>
                    <td className="py-3 px-4 font-mono text-neutral-800">{cn.invoice_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{cn.customer_name}</td>
                    <td className="py-3 px-4 text-neutral-700">{cn.reason}</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-700 text-right">
                      - ₹ {cn.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{cn.date}</td>
                    <td className="py-3 px-4 text-neutral-600 font-medium">{cn.approved_by}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Credited
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* GST Details Tab */}
      {activeSubTab === 'gst' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-2xs">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">GSTR-1 Tax Audit Register</h3>
              <p className="text-[11px] text-neutral-500">Statutory GST liability breakdown by invoice, HSN code 3923 and state POS</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] bg-neutral-100 text-neutral-800 font-semibold px-2 py-0.5 rounded border border-neutral-300">
                HSN 3923 (Plastic Articles)
              </span>
              <span className="text-[11px] bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded border border-emerald-200">
                GSTR-1 Ready
              </span>
            </div>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-3">Invoice No.</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">GSTIN</th>
                <th className="py-3 px-2 text-center">POS</th>
                <th className="py-3 px-3 text-right">Taxable Base</th>
                <th className="py-3 px-3 text-right">CGST (9%)</th>
                <th className="py-3 px-3 text-right">SGST (9%)</th>
                <th className="py-3 px-3 text-right">IGST (18%)</th>
                <th className="py-3 px-3 text-right">Total Tax</th>
                <th className="py-3 px-3 text-right">Total Invoice</th>
                <th className="py-3 px-2 text-center">Filing Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-3 font-mono font-medium text-neutral-900">{inv.invoice_number}</td>
                  <td className="py-3 px-3 font-semibold text-neutral-900">{inv.customer_name}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-neutral-600">{(inv as any).customer_gstin || '27AABCS1234F1Z1'}</td>
                  <td className="py-3 px-2 text-center text-neutral-600 font-mono text-[11px]">{(inv as any).customer_state === 'Maharashtra' ? 'MH-27' : 'PB-03'}</td>
                  <td className="py-3 px-3 font-mono font-medium text-neutral-900 text-right">₹ {inv.taxable_value.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 font-mono text-neutral-700 text-right">₹ {inv.cgst_amount.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 font-mono text-neutral-700 text-right">₹ {inv.sgst_amount.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 font-mono text-neutral-700 text-right">₹ {inv.igst_amount.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 font-mono font-bold text-neutral-900 text-right">₹ {inv.total_tax.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 font-mono font-bold text-neutral-900 text-right">₹ {inv.total_amount.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-2 text-center">
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      Export Ready
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Bottom Split: Tax Summary (Left) + Logistics & Recent Payments (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tax Summary (Current Month) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-3">
              <h2 className="text-sm font-bold text-neutral-900">Tax Summary (Current Month)</h2>
              <span className="text-[11px] bg-neutral-100 text-neutral-700 font-medium px-2 py-0.5 rounded">
                GSTR-1 Ready
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-neutral-100">
                <span className="text-neutral-600">Taxable Value:</span>
                <span className="font-mono font-bold text-neutral-900">₹ 4,85,000</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-neutral-100">
                <span className="text-neutral-600">CGST (9%):</span>
                <span className="font-mono font-medium text-neutral-800">₹ 43,650</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-neutral-100">
                <span className="text-neutral-600">SGST (9%):</span>
                <span className="font-mono font-medium text-neutral-800">₹ 43,650</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-neutral-100">
                <span className="text-neutral-600">IGST:</span>
                <span className="font-mono font-medium text-neutral-400">₹ 0</span>
              </div>
              <div className="flex justify-between items-center pt-2 text-sm">
                <span className="font-bold text-neutral-900">Total Tax:</span>
                <span className="font-mono font-bold text-neutral-900">₹ 87,300</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 text-[11px] text-neutral-500 flex justify-between">
            <span>Company GSTIN: <strong>27AABCM8921P1Z4</strong></span>
            <span>State: <strong>Maharashtra (27)</strong></span>
          </div>
        </div>

        {/* Logistics & Recent Payments */}
        <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-3">
              <h2 className="text-sm font-bold text-neutral-900">Recent Payments & E-Way Logistics</h2>
              <span className="text-xs text-neutral-500 font-medium">Bank Settlements</span>
            </div>

            {/* Logistics Card Snippet matching reference */}
            <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3] mb-3 grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="block text-[10px] text-neutral-500 font-medium">Transporter:</span>
                <span className="font-semibold text-neutral-800">Balaji Logistics</span>
              </div>
              <div>
                <span className="block text-[10px] text-neutral-500 font-medium">Vehicle No:</span>
                <span className="font-mono font-semibold text-neutral-800">MH 12 AB 1234</span>
              </div>
              <div>
                <span className="block text-[10px] text-neutral-500 font-medium">E-Way Bill:</span>
                <span className="font-mono font-semibold text-neutral-900">125434678912</span>
              </div>
            </div>

            {/* Payments Table */}
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-500">
                  <th className="py-2 px-3">Invoice No.</th>
                  <th className="py-2 px-3">Customer</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 px-3">Mode</th>
                  <th className="py-2 px-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-neutral-500">
                      No payments recorded for this customer.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-[#FAFAF9]">
                    <td className="py-2 px-3 font-mono font-medium text-neutral-900">{pay.invoice_number}</td>
                    <td className="py-2 px-3 font-semibold text-neutral-900">{pay.customer_name}</td>
                    <td className="py-2 px-3 font-mono font-bold text-neutral-900 text-right">
                      ₹ {pay.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-[10px] bg-neutral-100 px-1.5 py-0.5 rounded font-mono font-medium text-neutral-700">
                        {pay.payment_mode}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-neutral-500">{pay.payment_date}</td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>

          <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
            <span>Outstanding Collections: <strong className="text-amber-800">₹ 1,70,500</strong></span>
            <span>Collection Efficiency: <strong className="text-emerald-800">86.2%</strong></span>
          </div>
        </div>
      </div>

      {/* Modal: Create Invoice */}
      <Modal
        isOpen={isCreateInvoiceOpen}
        onClose={() => setIsCreateInvoiceOpen(false)}
        title="Generate GST Tax Invoice"
        subtitle="Automated CGST (9%) + SGST (9%) or IGST (18%) calculation adhering to Indian GST standards"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Select Customer *</label>
            <select
              required
              value={newInvoice.customer_id}
              onChange={(e) => {
                const cust = customers.find((c) => c.id === e.target.value);
                setNewInvoice({
                  ...newInvoice,
                  customer_id: e.target.value,
                  is_interstate: cust ? cust.state !== 'Maharashtra' : false
                });
              }}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.customer_name} ({c.state} • GSTIN: {c.gstin})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Taxable Value (₹) *</label>
              <input
                type="number"
                required
                value={newInvoice.taxable_value}
                onChange={(e) => setNewInvoice({ ...newInvoice, taxable_value: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Tax Classification</label>
              <div className="pt-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="interstate"
                  checked={newInvoice.is_interstate}
                  onChange={(e) => setNewInvoice({ ...newInvoice, is_interstate: e.target.checked })}
                  className="rounded border-[#E5E5E3] text-[#181B1F] focus:ring-[#181B1F]"
                />
                <label htmlFor="interstate" className="text-neutral-700 cursor-pointer">
                  Interstate (Apply 18% IGST)
                </label>
              </div>
            </div>
          </div>

          {/* Computed preview */}
          <div className="p-3 bg-[#FAFAF9] rounded border border-[#E5E5E3] space-y-1 text-neutral-700">
            <div className="flex justify-between">
              <span>Taxable Value:</span>
              <span className="font-mono font-semibold">₹ {Number(newInvoice.taxable_value || 0).toLocaleString('en-IN')}</span>
            </div>
            {!newInvoice.is_interstate ? (
              <>
                <div className="flex justify-between text-[11px] text-neutral-500">
                  <span>CGST (9%):</span>
                  <span className="font-mono">₹ {(Number(newInvoice.taxable_value || 0) * 0.09).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[11px] text-neutral-500">
                  <span>SGST (9%):</span>
                  <span className="font-mono">₹ {(Number(newInvoice.taxable_value || 0) * 0.09).toLocaleString('en-IN')}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-[11px] text-neutral-500">
                <span>IGST (18%):</span>
                <span className="font-mono">₹ {(Number(newInvoice.taxable_value || 0) * 0.18).toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 border-t border-[#E5E5E3] text-sm font-bold text-neutral-900">
              <span>Gross Invoice Amount:</span>
              <span className="font-mono text-neutral-900">
                ₹ {(Number(newInvoice.taxable_value || 0) * 1.18).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreateInvoiceOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-700 hover:bg-[#FAFAF9] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium shadow-2xs cursor-pointer"
            >
              Post Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Record Payment */}
      <Modal
        isOpen={isRecordPaymentOpen}
        onClose={() => setIsRecordPaymentOpen(false)}
        title="Record Bank Payment Receipt"
        subtitle="Post customer payment settlement against outstanding sales invoices"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Select Invoice *</label>
            <select
              required
              value={newPayment.invoice_id}
              onChange={(e) => {
                const inv = invoices.find((i) => i.id === e.target.value);
                setNewPayment({
                  ...newPayment,
                  invoice_id: e.target.value,
                  amount: inv ? String(inv.balance_due || inv.total_amount) : ''
                });
              }}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
            >
              <option value="">-- Choose Invoice --</option>
              {invoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoice_number} - {inv.customer_name} (Due: ₹ {(inv.balance_due || inv.total_amount).toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Payment Amount (₹) *</label>
              <input
                type="number"
                required
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Payment Mode *</label>
              <select
                value={newPayment.payment_mode}
                onChange={(e) => setNewPayment({ ...newPayment, payment_mode: e.target.value as any })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              >
                <option>RTGS</option>
                <option>NEFT</option>
                <option>Cheque</option>
                <option>UPI</option>
                <option>Cash</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Bank Reference / UTR Number</label>
            <input
              type="text"
              placeholder="e.g. HDFC0001928374"
              value={newPayment.reference_number}
              onChange={(e) => setNewPayment({ ...newPayment, reference_number: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
            />
          </div>

          <div className="pt-3 border-t border-neutral-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsRecordPaymentOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-700 hover:bg-[#FAFAF9] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium shadow-2xs cursor-pointer"
            >
              Record Payment
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Printable Tax Invoice Preview */}
      <Modal
        isOpen={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
        title="Tax Invoice Preview"
        subtitle={previewInvoice?.invoice_number}
        maxWidth="xl"
      >
        {previewInvoice && (
          <div className="p-4 border border-[#E5E5E3] rounded-lg space-y-4 text-xs font-sans">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-[#E5E5E3] pb-3">
              <div>
                <img
                  src="/images/maruti-logo.png"
                  alt="Maruti Polymers Logo"
                  className="h-10 w-auto mb-1.5 object-contain"
                />
                <p className="text-neutral-600">Plot C-14, MIDC Shiroli, Kolhapur, Maharashtra</p>
                <p className="font-mono text-neutral-600">GSTIN: 27AABCM8921P1Z4</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-neutral-900 font-mono">{previewInvoice.invoice_number}</span>
                <p className="text-neutral-500">Date: {previewInvoice.invoice_date}</p>
                <p className="text-neutral-500">Due: {previewInvoice.due_date}</p>
              </div>
            </div>

            {/* Bill To */}
            <div className="p-2.5 bg-[#FAFAF9] rounded border border-[#E5E5E3]">
              <span className="font-semibold text-neutral-700 block mb-0.5">Billed To:</span>
              <p className="font-bold text-neutral-900">{previewInvoice.customer_name}</p>
              <p className="text-neutral-600 font-mono">GSTIN: {previewInvoice.customer_gstin || '27AABCU1234H1Z6'}</p>
              <p className="text-neutral-600">State: {previewInvoice.customer_state || 'Maharashtra'}</p>
            </div>

            {/* Amount details */}
            <div className="space-y-1 text-neutral-800">
              <div className="flex justify-between py-1 border-b border-[#E5E5E3]">
                <span>Taxable Amount</span>
                <span className="font-mono">₹ {previewInvoice.taxable_value.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E5E5E3] text-neutral-600">
                <span>CGST ({previewInvoice.cgst_rate}%)</span>
                <span className="font-mono">₹ {previewInvoice.cgst_amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E5E5E3] text-neutral-600">
                <span>SGST ({previewInvoice.sgst_rate}%)</span>
                <span className="font-mono">₹ {previewInvoice.sgst_amount.toLocaleString('en-IN')}</span>
              </div>
              {previewInvoice.igst_amount > 0 && (
                <div className="flex justify-between py-1 border-b border-[#E5E5E3] text-neutral-600">
                  <span>IGST ({previewInvoice.igst_rate}%)</span>
                  <span className="font-mono">₹ {previewInvoice.igst_amount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-sm font-bold text-neutral-900">
                <span>Total Invoice Value:</span>
                <span className="font-mono text-neutral-900">₹ {previewInvoice.total_amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#181B1F] text-white rounded font-medium text-xs hover:bg-[#2C3138] cursor-pointer shadow-2xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
