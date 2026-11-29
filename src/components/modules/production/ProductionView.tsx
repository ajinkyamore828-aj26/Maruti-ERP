import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Cpu, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Play, 
  Check, 
  FileText,
  AlertCircle
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  getWorkOrders, 
  createWorkOrder, 
  updateWorkOrderStatus, 
  getBoms, 
  getProductionStats, 
  getFinishedGoods,
  getMachines 
} from '../../../api/client';
import { WorkOrder, Bom, Product, Machine } from '../../../types/erp';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const ProductionView: React.FC<{ globalSearch?: string }> = ({ globalSearch }) => {
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'bom' | 'scheduling' | 'reports'>('orders');
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [boms, setBoms] = useState<Bom[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [productFilter, setProductFilter] = useState('All Products');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);

  // Modals
  const [isCreateWoOpen, setIsCreateWoOpen] = useState(false);
  const [selectedBom, setSelectedBom] = useState<Bom | null>(null);

  // Form state
  const [newWo, setNewWo] = useState({
    product_id: '',
    planned_qty: '20000',
    planned_start: '25 Apr 08:00',
    planned_end: '25 Apr 16:00',
    machine_id: '',
    supervisor: 'Rohit Deshmukh',
    priority: 'Normal'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [woRes, bomRes, prodRes, machRes, statRes] = await Promise.all([
        getWorkOrders({ status: statusFilter, product_id: productFilter, search }),
        getBoms(),
        getFinishedGoods(),
        getMachines(),
        getProductionStats()
      ]);
      setWorkOrders(woRes);
      setBoms(bomRes);
      setProducts(prodRes);
      setMachines(machRes);
      setStats(statRes);

      if (bomRes.length > 0 && !selectedBom) {
        setSelectedBom(bomRes[0]);
      }
    } catch (err) {
      console.error('Failed to load production data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, productFilter, search]);

  // Client-side instant reactive filtering
  const filteredWorkOrders = workOrders.filter((wo) => {
    const matchesSearch = !search ||
      wo.wo_number?.toLowerCase().includes(search.toLowerCase()) ||
      wo.product_name?.toLowerCase().includes(search.toLowerCase()) ||
      wo.supervisor?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || wo.status === statusFilter;
    const matchesProduct = productFilter === 'All Products' || wo.product_id === productFilter;
    return matchesSearch && matchesStatus && matchesProduct;
  });

  const handleCreateWo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createWorkOrder(newWo);
      setIsCreateWoOpen(false);
      setNewWo({
        product_id: '',
        planned_qty: '20000',
        planned_start: '25 Apr 08:00',
        planned_end: '25 Apr 16:00',
        machine_id: '',
        supervisor: 'Rohit Deshmukh',
        priority: 'Normal'
      });
      loadData();
    } catch (err: any) {
      alert(`Error creating work order: ${err.message}`);
    }
  };

  const handleAdvanceStatus = async (wo: WorkOrder) => {
    let nextStatus = wo.status;
    let nextProgress = wo.progress_pct;

    if (wo.status === 'Planned' || wo.status === 'Pending') {
      nextStatus = 'In Progress';
      nextProgress = 30;
    } else if (wo.status === 'In Progress') {
      nextStatus = 'Completed';
      nextProgress = 100;
    }

    try {
      await updateWorkOrderStatus(wo.id, {
        status: nextStatus,
        progress_pct: nextProgress,
        actual_good_qty: nextStatus === 'Completed' ? wo.planned_qty : wo.actual_good_qty
      });
      loadData();
    } catch (err: any) {
      alert(`Error updating work order: ${err.message}`);
    }
  };

  // Dynamic Pie chart data computed from currently filtered work orders
  const inProgressList = filteredWorkOrders.filter(wo => wo.status === 'In Progress');
  const plannedList = filteredWorkOrders.filter(wo => wo.status === 'Planned');
  const pendingList = filteredWorkOrders.filter(wo => wo.status === 'Pending');
  const completedList = filteredWorkOrders.filter(wo => wo.status === 'Completed');

  const totalFilteredCount = filteredWorkOrders.length;
  const inProgressVal = inProgressList.length;
  const plannedVal = plannedList.length;
  const pendingVal = pendingList.length;
  const completedVal = completedList.length;

  const totalCalculated = inProgressVal + plannedVal + pendingVal + completedVal;
  const avgProgress = totalFilteredCount > 0 
    ? Math.round(filteredWorkOrders.reduce((sum, wo) => sum + (wo.progress_pct || 0), 0) / totalFilteredCount)
    : 0;

  const rawPieData = [
    { name: 'In Progress', value: inProgressVal, color: '#181B1F' },
    { name: 'Planned', value: plannedVal, color: '#64748B' },
    { name: 'Pending', value: pendingVal, color: '#CBD5E1' },
    { name: 'Completed', value: completedVal, color: '#2D5A27' }
  ].filter(item => item.value > 0);

  const progressPieData = rawPieData.length > 0 ? rawPieData : [
    { name: 'No Orders', value: 1, color: '#E5E5E3' }
  ];

  const currentBom = selectedBom || boms[0];

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] gap-2.5">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'orders', label: 'Work Orders' },
            { id: 'bom', label: 'BOM' },
            { id: 'scheduling', label: 'Scheduling' },
            { id: 'reports', label: 'Production Reports' },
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
          onClick={() => setIsCreateWoOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-sm mb-2 self-start sm:self-auto shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Create Work Order</span>
        </button>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search work order or product..."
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
            <option>In Progress</option>
            <option>Planned</option>
            <option>Pending</option>
            <option>Completed</option>
          </select>

          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option>All Products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
        </div>
      </div>

      {/* 3. Main Operational Views conditional on activeSubTab */}
      {activeSubTab === 'orders' && (
        <>
          <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  <th className="py-3 px-4">WO No.</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4 text-right">Qty</th>
                  <th className="py-3 px-4">Planned Start</th>
                  <th className="py-3 px-4">Planned End</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 min-w-[140px]">Progress</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3] text-xs">
                {filteredWorkOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-neutral-500">
                      No work orders found matching the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredWorkOrders.map((wo) => (
                  <tr key={wo.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{wo.wo_number}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{wo.product_name}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                      {wo.planned_qty.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{wo.planned_start}</td>
                    <td className="py-3 px-4 text-neutral-600">{wo.planned_end}</td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={wo.status} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-neutral-100 overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-300 ${
                              wo.status === 'Completed' ? 'bg-[#2D5A27]' : 'bg-[#181B1F]'
                            }`}
                            style={{ width: `${wo.progress_pct}%` }}
                          ></div>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-neutral-800 w-8 text-right">
                          {wo.progress_pct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {wo.status !== 'Completed' ? (
                        <button
                          onClick={() => handleAdvanceStatus(wo)}
                          className="px-2.5 py-1 text-[11px] font-medium bg-[#F4F4F3] text-neutral-800 rounded hover:bg-[#EAEAE8] transition-colors border border-[#E5E5E3]"
                        >
                          {wo.status === 'In Progress' ? 'Complete' : 'Start Run'}
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#2D5A27] flex items-center justify-end gap-1">
                          <Check className="w-3.5 h-3.5" /> Done
                        </span>
                      )}
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>

          {/* 4. Bottom Split: BOM Details (Left) + Production Progress Donut (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* BOM Details Panel */}
            <div className="lg:col-span-8 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E5E5E3]">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-neutral-900">
                      BOM for {currentBom?.product_name || '200ml Dahi Cup'}
                    </h2>
                    <span className="text-[11px] bg-[#EDF5ED] text-[#2D5A27] font-semibold px-2 py-0.5 rounded border border-[#D0E2CE]">
                      {currentBom?.version || 'Version 1.2 Approved'}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Effective from {currentBom?.effective_date || '10 Apr 2025'} • Controlled Food-Grade Formulation
                  </p>
                </div>
                <button 
                  onClick={() => setActiveSubTab('bom')}
                  className="px-2.5 py-1 text-xs font-medium text-neutral-800 hover:bg-[#F4F4F3] rounded border border-[#E5E5E3] transition-colors"
                >
                  View All BOMs
                </button>
              </div>

              <table className="w-full text-left border-collapse text-xs mt-2">
                <thead>
                  <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 bg-[#FAFAF9]">
                    <th className="py-2.5 px-3">Material</th>
                    <th className="py-2.5 px-3 text-right">Qty per Unit</th>
                    <th className="py-2.5 px-3">Unit</th>
                    <th className="py-2.5 px-3 text-right">Permitted Scrap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E3]">
                  {currentBom?.items?.map((item: any) => (
                    <tr key={item.id} className="hover:bg-[#FAFAF9]">
                      <td className="py-2.5 px-3 font-semibold text-neutral-900">{item.material_name}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-neutral-900 text-right">{item.qty_per_unit}</td>
                      <td className="py-2.5 px-3 text-neutral-600">{item.unit}</td>
                      <td className="py-2.5 px-3 text-neutral-600 text-right">{item.scrap_factor_pct || 1.0}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Production Progress Donut */}
            <div className="lg:col-span-4 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-neutral-900">Production Progress</h2>
                <span className="text-xs text-neutral-500 font-medium">Weekly Target</span>
              </div>

              <div className="h-44 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={progressPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={72}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {progressPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: 'none' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold text-neutral-900">{avgProgress}%</span>
                  <span className="text-[10px] text-neutral-500 font-medium">Avg Progress</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 pt-3 border-t border-[#E5E5E3] text-[11px] text-center">
                <div className="p-1">
                  <span className="block text-[10px] text-neutral-500">In Progress</span>
                  <span className="font-bold text-[#181B1F]">
                    {inProgressVal} {totalCalculated > 0 ? `(${Math.round((inProgressVal / totalCalculated) * 100)}%)` : ''}
                  </span>
                </div>
                <div className="p-1">
                  <span className="block text-[10px] text-neutral-500">Planned</span>
                  <span className="font-bold text-neutral-600">
                    {plannedVal} {totalCalculated > 0 ? `(${Math.round((plannedVal / totalCalculated) * 100)}%)` : ''}
                  </span>
                </div>
                <div className="p-1">
                  <span className="block text-[10px] text-neutral-500">Pending</span>
                  <span className="font-bold text-neutral-400">
                    {pendingVal} {totalCalculated > 0 ? `(${Math.round((pendingVal / totalCalculated) * 100)}%)` : ''}
                  </span>
                </div>
                <div className="p-1">
                  <span className="block text-[10px] text-neutral-500">Completed</span>
                  <span className="font-bold text-[#2D5A27]">
                    {completedVal} {totalCalculated > 0 ? `(${Math.round((completedVal / totalCalculated) * 100)}%)` : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* BOM Tab */}
      {activeSubTab === 'bom' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Bill of Materials (BOM) & Formula Library</h3>
              <p className="text-[11px] text-neutral-500">Standardized resin-to-color ratios, scrap allowances, and multi-cavity tooling specs</p>
            </div>
            <span className="text-xs font-medium text-neutral-700 bg-white px-2.5 py-1 rounded border border-[#E5E5E3]">
              Active BOMs: <strong className="text-neutral-900">{boms.length} Recipes</strong>
            </span>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">BOM Code</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Revision</th>
                <th className="py-3 px-4">Effective Date</th>
                <th className="py-3 px-4">Base Polymer</th>
                <th className="py-3 px-4 text-right">Masterbatch %</th>
                <th className="py-3 px-4 text-right">Scrap Factor</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {boms.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{b.id}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{b.product_name}</td>
                  <td className="py-3 px-4 font-mono text-neutral-700">{b.version}</td>
                  <td className="py-3 px-4 text-neutral-600">{b.effective_date}</td>
                  <td className="py-3 px-4 text-neutral-700 font-medium">Reliance H030SG (PP)</td>
                  <td className="py-3 px-4 font-mono text-neutral-800 text-right">2.0%</td>
                  <td className="py-3 px-4 font-mono text-neutral-600 text-right">1.5%</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] font-medium text-[#2D5A27] bg-[#EDF5ED] px-2 py-0.5 rounded border border-[#D0E2CE]">
                      Approved
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedBom(b);
                        setActiveSubTab('orders');
                      }}
                      className="text-xs font-semibold text-neutral-900 hover:underline"
                    >
                      View Items
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Scheduling Tab */}
      {activeSubTab === 'scheduling' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Line Allocation & Machine Shift Scheduling</h3>
              <p className="text-[11px] text-neutral-500">Live planned runs, assigned operators, mold installations, and shift deadlines</p>
            </div>
            <button
              onClick={() => setIsCreateWoOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule Run</span>
            </button>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">WO Number</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Operating Line</th>
                <th className="py-3 px-4 text-right">Scheduled Run Qty</th>
                <th className="py-3 px-4">Planned Window</th>
                <th className="py-3 px-4">Supervisor In-Charge</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredWorkOrders.map((wo, idx) => (
                <tr key={wo.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{wo.wo_number}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{wo.product_name}</td>
                  <td className="py-3 px-4 text-neutral-700 font-mono font-medium">M-0{1 + (idx % 6)} (Thermoform)</td>
                  <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                    {wo.planned_qty.toLocaleString('en-IN')} pcs
                  </td>
                  <td className="py-3 px-4 text-neutral-600">{wo.planned_start} – {wo.planned_end}</td>
                  <td className="py-3 px-4 text-neutral-700">{wo.supervisor}</td>
                  <td className="py-3 px-4 text-center">
                    <StatusBadge status={wo.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Production Reports Tab */}
      {activeSubTab === 'reports' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Production Output & Efficiency Register</h3>
              <p className="text-[11px] text-neutral-500">Daily shop floor work order completion, actual piece yield, and scrap logs</p>
            </div>
            <span className="text-xs font-medium text-neutral-700 bg-white px-2.5 py-1 rounded border border-[#E5E5E3]">
              Clearance: <strong className="text-[#2D5A27]">All Runs Audited</strong>
            </span>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">WO Ref</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4 text-right">Planned Target</th>
                <th className="py-3 px-4 text-right">Actual Output</th>
                <th className="py-3 px-4 text-right">Scrap Rate</th>
                <th className="py-3 px-4 text-center">Completion Rate</th>
                <th className="py-3 px-4">Verified By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredWorkOrders.map((wo) => (
                <tr key={wo.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{wo.wo_number}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{wo.product_name}</td>
                  <td className="py-3 px-4 font-mono text-neutral-600 text-right">{wo.planned_qty.toLocaleString('en-IN')} pcs</td>
                  <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                    {Math.round(wo.planned_qty * (wo.progress_pct / 100)).toLocaleString('en-IN')} pcs
                  </td>
                  <td className="py-3 px-4 font-mono text-neutral-700 text-right">1.6%</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] font-mono font-bold text-[#2D5A27] bg-[#EDF5ED] px-2 py-0.5 rounded border border-[#D0E2CE]">
                      {wo.progress_pct}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-neutral-600">{wo.supervisor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Create Work Order */}
      <Modal
        isOpen={isCreateWoOpen}
        onClose={() => setIsCreateWoOpen(false)}
        title="Create Production Work Order"
        subtitle="Schedule thermoforming or injection molding run with verified machine compatibility"
      >
        <form onSubmit={handleCreateWo} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Target Product *</label>
            <select
              required
              value={newWo.product_id}
              onChange={(e) => setNewWo({ ...newWo, product_id: e.target.value })}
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
              <label className="block text-neutral-700 font-semibold mb-1">Planned Quantity *</label>
              <input
                type="number"
                required
                value={newWo.planned_qty}
                onChange={(e) => setNewWo({ ...newWo, planned_qty: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Assigned Machine</label>
              <select
                value={newWo.machine_id}
                onChange={(e) => setNewWo({ ...newWo, machine_id: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              >
                <option value="">-- Auto-Assign --</option>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>{m.machine_code} - {m.machine_name} ({m.status})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Planned Start</label>
              <input
                type="text"
                placeholder="e.g. 25 Apr 08:00"
                value={newWo.planned_start}
                onChange={(e) => setNewWo({ ...newWo, planned_start: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Planned End</label>
              <input
                type="text"
                placeholder="e.g. 25 Apr 16:00"
                value={newWo.planned_end}
                onChange={(e) => setNewWo({ ...newWo, planned_end: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Supervisor</label>
              <input
                type="text"
                value={newWo.supervisor}
                onChange={(e) => setNewWo({ ...newWo, supervisor: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Priority</label>
              <select
                value={newWo.priority}
                onChange={(e) => setNewWo({ ...newWo, priority: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              >
                <option>Normal</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreateWoOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Release Order
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
