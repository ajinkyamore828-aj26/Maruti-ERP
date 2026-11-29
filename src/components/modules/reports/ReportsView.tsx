import React, { useEffect, useState } from 'react';
import { 
  Download, 
  Filter, 
  BarChart3, 
  TrendingUp, 
  PieChart as PieIcon, 
  Layers, 
  Calendar,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  DollarSign
} from 'lucide-react';
import { getReportsAnalytics } from '../../../api/client';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

interface ReportsViewProps {
  dateFilter?: string;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ dateFilter = 'Last 7 Days' }) => {
  const [activeSubTab, setActiveSubTab] = useState<'sales' | 'production' | 'inventory' | 'quality' | 'financials'>('sales');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [plantFilter, setPlantFilter] = useState('All Plants (Kolhapur MIDC)');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const loadData = async (plant?: string, status?: string) => {
    try {
      setLoading(true);
      const res = await getReportsAnalytics({ 
        plant: plant || plantFilter, 
        status: status || statusFilter,
        dateFilter
      });
      setData(res);
    } catch (err) {
      console.error('Failed to load reports analytics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(plantFilter, statusFilter);
  }, [plantFilter, statusFilter, dateFilter]);

  const handleResetFilters = () => {
    setPlantFilter('All Plants (Kolhapur MIDC)');
    setStatusFilter('All Status');
  };

  if (loading && !data) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px] bg-[#F8F8F7]">
        <div className="flex items-center gap-3 text-neutral-500 text-sm">
          <RefreshCw className="w-5 h-5 animate-spin text-neutral-700" />
          <span>Generating analytical reports...</span>
        </div>
      </div>
    );
  }

  const salesByCustomer = data?.salesByCustomer || [];
  const productionOutput = data?.productionOutput || [];
  const topProducts = data?.topProducts || [];
  const stockValuation = data?.stockValuation || { rawMaterials: 0, finishedGoods: 0, total: 0 };
  const abcAnalysis = data?.abcAnalysis || [];

  const totalSales = salesByCustomer.reduce((acc: number, curr: any) => acc + (curr.sales || 0), 0);
  const totalActual = productionOutput.reduce((acc: number, curr: any) => acc + (curr.actual || 0), 0);
  const totalPlanned = productionOutput.reduce((acc: number, curr: any) => acc + (curr.planned || 0), 0);
  const efficiency = totalPlanned > 0 ? ((totalActual / totalPlanned) * 100).toFixed(1) : '97.4';

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] gap-2.5">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'sales', label: 'Sales' },
            { id: 'production', label: 'Production' },
            { id: 'inventory', label: 'Inventory' },
            { id: 'quality', label: 'Quality' },
            { id: 'financials', label: 'Financials' },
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
          <a
            href={`/api/reports/export/${activeSubTab === 'inventory' ? 'inventory' : 'sales'}`}
            download
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5E5E3] rounded-md bg-white text-neutral-700 hover:bg-[#FAFAF9] transition-colors shadow-2xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-neutral-500" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />

          {/* Plant Selector */}
          <div className="relative">
            <select
              value={plantFilter}
              onChange={(e) => setPlantFilter(e.target.value)}
              className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 font-medium focus:outline-none focus:ring-1 focus:ring-[#181B1F] shadow-2xs cursor-pointer"
            >
              <option value="All Plants (Kolhapur MIDC)">All Plants (Kolhapur MIDC)</option>
              <option value="Plant 1 - Thermoforming">Plant 1 - Thermoforming</option>
              <option value="Plant 2 - Injection Molding">Plant 2 - Injection Molding</option>
            </select>
          </div>

          {/* Status Selector */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 font-medium focus:outline-none focus:ring-1 focus:ring-[#181B1F] shadow-2xs cursor-pointer"
            >
              <option value="All Status">All Status</option>
              <option value="Released & Dispatched">Released & Dispatched</option>
              <option value="In Execution">In Execution</option>
            </select>
          </div>

          {/* Active Filter Indicator */}
          {(plantFilter !== 'All Plants (Kolhapur MIDC)' || statusFilter !== 'All Status') && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200 transition-colors cursor-pointer"
              title="Reset all filters to default"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {loading && (
            <span className="flex items-center gap-1.5 text-[11px] text-neutral-700 font-medium">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span>Updating...</span>
            </span>
          )}
          <span className="text-[11px] font-semibold text-neutral-600 bg-[#FAFAF9] px-2.5 py-1 rounded border border-[#E5E5E3]">
            {plantFilter === 'All Plants (Kolhapur MIDC)' ? 'MIDC Gokul Shirgaon' : plantFilter}
          </span>
        </div>
      </div>

      {/* 3. Dynamic Top Row Charts & Analytical Panels based on activeSubTab */}
      {activeSubTab === 'sales' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sales by Customer Bar Chart */}
            <div className="lg:col-span-6 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Sales by Customer</h2>
                    <p className="text-xs text-neutral-500">
                      {plantFilter === 'All Plants (Kolhapur MIDC)' ? 'Gross billing per commercial client' : `${plantFilter} client allocation`} ({statusFilter})
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 font-mono">
                    Total: ₹ {(totalSales / 100000).toFixed(2)} L
                  </span>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesByCustomer} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis 
                        dataKey="customer" 
                        tick={{ fontSize: 10, fill: '#71717A' }} 
                        axisLine={{ stroke: '#E5E5E3' }} 
                        tickLine={false} 
                        angle={-20}
                        textAnchor="end"
                      />
                      <YAxis 
                        tick={{ fontSize: 10, fill: '#71717A' }} 
                        axisLine={false} 
                        tickLine={false} 
                        tickFormatter={(val) => `₹${val / 1000}k`} 
                      />
                      <Tooltip 
                        formatter={(val: any) => [`₹ ${Number(val).toLocaleString('en-IN')}`, 'Gross Sales']}
                        contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }}
                      />
                      <Bar dataKey="sales" fill="#181B1F" radius={[3, 3, 0, 0]} maxBarSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Accounts Plotted: <strong>{salesByCustomer.length}</strong></span>
                <span>Avg Order Realization: <strong>₹ {Math.round(totalSales / (salesByCustomer.length || 1)).toLocaleString('en-IN')}</strong></span>
              </div>
            </div>

            {/* Production Output Line Chart */}
            <div className="lg:col-span-6 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Production Output</h2>
                    <p className="text-xs text-neutral-500">
                      Target scheduled run vs actual good pieces ({plantFilter})
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-semibold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-300">
                      OEE: {efficiency}%
                    </span>
                    <div className="flex items-center gap-2.5 text-[11px] font-medium text-neutral-600">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-[#181B1F]"></span> Planned</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-[#15803D]"></span> Actual</span>
                    </div>
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={productionOutput} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                      <Tooltip 
                        formatter={(val: any, name: any) => [`${Number(val).toLocaleString('en-IN')} units`, name === 'planned' ? 'Planned Target' : 'Actual Good Output']}
                        contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }}
                      />
                      <Line type="monotone" dataKey="planned" stroke="#181B1F" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="actual" stroke="#15803D" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Total Planned: <strong>{totalPlanned.toLocaleString('en-IN')} units</strong></span>
                <span>Total Actual: <strong>{totalActual.toLocaleString('en-IN')} units</strong></span>
              </div>
            </div>
          </div>

          {/* Bottom 3 Analytical Panels for Sales */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-sm font-bold text-neutral-900">Top Products</h2>
                  <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider">Thermoform</span>
                </div>
                <p className="text-xs text-neutral-500 mb-4">Volume production share this cycle</p>
                <div className="space-y-3">
                  {topProducts.map((p: any) => (
                    <div key={p.name} className="space-y-1 text-xs">
                      <div className="flex justify-between items-center font-medium">
                        <span className="text-neutral-800">{p.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-neutral-500">{p.units}</span>
                          <span className="font-bold text-neutral-900 font-mono">{p.share}%</span>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                        <div className="h-full bg-[#181B1F]" style={{ width: `${p.share}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-3 mt-4 border-t border-neutral-100 text-[11px] text-neutral-500 flex justify-between">
                <span>Active SKUs: <strong>{topProducts.length}</strong></span>
                <span>Primary Resin: <strong>PP Food Grade</strong></span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-sm font-bold text-neutral-900">Regional B2B Market</h2>
                  <span className="text-[10px] font-semibold text-neutral-700 bg-neutral-100 px-1.5 py-0.5 rounded border border-neutral-300">
                    Industrial Hubs
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mb-4">Sales dispatch concentration</p>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                    <span className="text-neutral-600">Kolhapur & Shiroli MIDC:</span>
                    <span className="font-mono font-bold text-neutral-900">62.4% (₹ 4.02 L)</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                    <span className="text-neutral-600">Pune / PCMC Automotive & Dairy:</span>
                    <span className="font-mono font-bold text-neutral-900">23.8% (₹ 1.53 L)</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-neutral-600">Belagavi & North Karnataka:</span>
                    <span className="font-mono font-bold text-neutral-900">13.8% (₹ 0.89 L)</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 mt-4 border-t border-neutral-100 text-[11px] text-neutral-500 flex justify-between">
                <span>Commercial Tier: <strong>Tier-1 Direct B2B</strong></span>
                <span>Payment Terms: <strong>Net 30 Days</strong></span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-sm font-bold text-neutral-900">Invoicing Status</h2>
                  <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    Settlements
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mb-4">GST billing and collections</p>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                    <span className="text-neutral-600">Collected (Paid):</span>
                    <span className="font-mono font-bold text-emerald-800">₹ 4,08,000</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100">
                    <span className="text-neutral-600">Pending Within Due Date:</span>
                    <span className="font-mono font-bold text-neutral-900">₹ 1,49,600</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-neutral-600">Overdue Follow-up:</span>
                    <span className="font-mono font-bold text-amber-800">₹ 86,000</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 mt-4 border-t border-neutral-100 text-[11px] text-neutral-500 flex justify-between">
                <span>Collection Efficiency: <strong>91.4%</strong></span>
                <span>Overdue Ratio: <strong>8.6%</strong></span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Production Analytics */}
      {activeSubTab === 'production' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Machine Line Output vs Target</h2>
                    <p className="text-xs text-neutral-500">Daily unit production across M-01 to M-06</p>
                  </div>
                  <span className="text-[11px] font-bold text-neutral-800 bg-neutral-100 px-2.5 py-1 rounded border border-neutral-300">
                    Total Good: 2,20,000 pcs
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { line: 'M-01 (Dahi Cup)', actual: 52000, target: 50000 },
                        { line: 'M-02 (Meal Tray)', actual: 46000, target: 45000 },
                        { line: 'M-03 (Clamshell)', actual: 49000, target: 50000 },
                        { line: 'M-04 (Tub 500ml)', actual: 28000, target: 30000 },
                        { line: 'M-05 (Blister)', actual: 24000, target: 25000 },
                        { line: 'M-06 (Injection)', actual: 21000, target: 22000 },
                      ]}
                      margin={{ top: 10, right: 10, left: -10, bottom: 25 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis dataKey="line" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} angle={-15} textAnchor="end" />
                      <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000}k`} />
                      <Tooltip contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }} />
                      <Bar dataKey="target" fill="#A1A1AA" name="Target Plan" radius={[3, 3, 0, 0]} maxBarSize={22} />
                      <Bar dataKey="actual" fill="#181B1F" name="Actual Good Output" radius={[3, 3, 0, 0]} maxBarSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Fastest Cycle: <strong>M-01 (2.4s cycle time)</strong></span>
                <span>Active Mold Tooling: <strong>6 High-Cavity Molds</strong></span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Shift Efficiency & Scrappage</h2>
                    <p className="text-xs text-neutral-500">7-Day production trend vs planned</p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    OEE 97.4%
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={productionOutput} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={(val) => `${val / 1000}k`} />
                      <Tooltip contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }} />
                      <Line type="monotone" dataKey="actual" stroke="#15803D" strokeWidth={2} dot={{ r: 3 }} name="Actual Good" />
                      <Line type="monotone" dataKey="planned" stroke="#181B1F" strokeWidth={2} dot={{ r: 3 }} name="Planned" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Avg Daily Output: <strong>31,400 pcs</strong></span>
                <span>Scrap Rate: <strong className="text-emerald-800">1.8% (Target &lt; 3%)</strong></span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Shift Production Balance</h2>
              <p className="text-xs text-neutral-500 mb-3">24-hour manufacturing distribution</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Shift A (06:00 – 14:00):</span>
                  <span className="font-bold text-neutral-900 font-mono">42.5% (93,500 pcs)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Shift B (14:00 – 22:00):</span>
                  <span className="font-bold text-neutral-900 font-mono">37.8% (83,160 pcs)</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Shift C (22:00 – 06:00):</span>
                  <span className="font-bold text-neutral-900 font-mono">19.7% (43,340 pcs)</span>
                </div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Regrind & Material Recovery</h2>
              <p className="text-xs text-neutral-500 mb-3">In-line granulator edge-trim recycling</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Skeleton Scrap Generated:</span>
                  <span className="font-bold text-neutral-900 font-mono">480 kg</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Granulated & Recycled:</span>
                  <span className="font-bold text-emerald-800 font-mono">465 kg (96.8%)</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Purge Waste:</span>
                  <span className="font-bold text-neutral-500 font-mono">15 kg</span>
                </div>
              </div>
            </div>
            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Overall Plant OEE</h2>
              <p className="text-xs text-neutral-500 mb-3">Availability, performance, quality</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Availability Rate:</span>
                  <span className="font-bold text-neutral-900 font-mono">98.2%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Performance Efficiency:</span>
                  <span className="font-bold text-neutral-900 font-mono">99.1%</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">First-Pass Quality Yield:</span>
                  <span className="font-bold text-emerald-800 font-mono">98.8%</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Inventory Analytics */}
      {activeSubTab === 'inventory' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Inventory Valuation by Warehouse Category</h2>
                    <p className="text-xs text-neutral-500">Working capital locked in plant inventory bays</p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 font-mono">
                    Total: ₹ {(stockValuation.total / 100000).toFixed(2)} L
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { category: 'PP Resin Silos', value: stockValuation.rawMaterials || 585000 },
                        { category: 'Finished Goods Yard', value: stockValuation.finishedGoods || 360000 },
                        { category: 'Masterbatch Chemical', value: 85000 },
                        { category: 'Packaging Cartons', value: 93600 },
                      ]}
                      margin={{ top: 10, right: 10, left: -10, bottom: 25 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} angle={-10} textAnchor="end" />
                      <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                      <Tooltip formatter={(v: any) => [`₹ ${Number(v).toLocaleString('en-IN')}`, 'Valuation']} contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }} />
                      <Bar dataKey="value" fill="#181B1F" radius={[3, 3, 0, 0]} maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Inventory Turns: <strong>14.2 turns / year</strong></span>
                <span>Days Sales of Inventory (DSI): <strong>25.7 Days</strong></span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-sm font-bold text-neutral-900">ABC Pareto Classification</h2>
                  <span className="text-[10px] font-semibold text-neutral-700 bg-neutral-100 px-1.5 py-0.5 rounded border border-neutral-300">
                    Audited
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mb-4">Inventory criticality categorization</p>
                <div className="space-y-3">
                  {abcAnalysis.map((item: any) => (
                    <div key={item.category} className="p-3 rounded bg-[#FAFAF9] border border-[#E5E5E3] text-xs">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-neutral-800">{item.category}</span>
                        <span className="font-mono font-bold text-neutral-900">{item.share}%</span>
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-tight">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-3 mt-4 border-t border-neutral-100 text-[11px] text-neutral-500 flex justify-between">
                <span>Priority Level: <strong>Class A Real-Time</strong></span>
                <span>Cycle Count: <strong>Bi-Weekly</strong></span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Stock Valuation Summary</h2>
              <p className="text-xs text-neutral-500 mb-3">Balance sheet audited figures</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Raw Materials:</span>
                  <span className="font-bold text-neutral-900 font-mono">₹ {stockValuation.rawMaterials.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Finished Goods:</span>
                  <span className="font-bold text-neutral-900 font-mono">₹ {stockValuation.finishedGoods.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Total Valuation:</span>
                  <span className="font-bold text-neutral-900 font-mono text-sm">₹ {stockValuation.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Reorder Triggers</h2>
              <p className="text-xs text-neutral-500 mb-3">Materials below minimum safety buffer</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-neutral-100">
                  <span className="text-neutral-800 font-medium">PP Resin (RM-001)</span>
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    2,500 kg (Min 5,000)
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-neutral-100">
                  <span className="text-neutral-800 font-medium">White Masterbatch (RM-002)</span>
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    800 kg (Min 1,500)
                  </span>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="text-neutral-800 font-medium">Packaging Film (RM-005)</span>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    12,300 pcs (Sufficient)
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Facility Allocation</h2>
              <p className="text-xs text-neutral-500 mb-3">Warehouse bay occupancy</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Silo Bay A-01 (Polymer):</span>
                  <span className="font-bold text-neutral-900 font-mono">78% Full</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Chemical Rack R-02 (Color):</span>
                  <span className="font-bold text-neutral-900 font-mono">65% Full</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">FG Staging Yard (Despatch):</span>
                  <span className="font-bold text-neutral-900 font-mono">54% Full</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Quality Analytics */}
      {activeSubTab === 'quality' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">First-Pass Yield (FPY) 7-Day Trend</h2>
                    <p className="text-xs text-neutral-500">Quality inspection clearance rate against 98.0% standard</p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                    Avg FPY: 99.1%
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { day: 'Mon', fpy: 98.4 },
                        { day: 'Tue', fpy: 99.1 },
                        { day: 'Wed', fpy: 98.8 },
                        { day: 'Thu', fpy: 99.4 },
                        { day: 'Fri', fpy: 98.9 },
                        { day: 'Sat', fpy: 99.3 },
                        { day: 'Sun', fpy: 99.5 },
                      ]}
                      margin={{ top: 10, right: 10, left: -10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} />
                      <YAxis domain={[97, 100]} tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} unit="%" />
                      <Tooltip formatter={(v: any) => [`${v}%`, 'First-Pass Yield']} contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }} />
                      <Line type="monotone" dataKey="fpy" stroke="#15803D" strokeWidth={2.5} dot={{ r: 4, fill: '#15803D' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Inspected Samples: <strong>3,43,000 units</strong></span>
                <span>PPM Defect Level: <strong>8,900 PPM</strong></span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Defect Root Cause Breakdown</h2>
                    <p className="text-xs text-neutral-500">Pareto distribution of flagged deviations</p>
                  </div>
                  <span className="text-[10px] font-semibold text-rose-800 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    QC Log
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { reason: 'Wall Thickness', share: 42 },
                        { reason: 'Rim Flatness', share: 28 },
                        { reason: 'Drop Impact', share: 18 },
                        { reason: 'Color Streaks', share: 12 },
                      ]}
                      margin={{ top: 10, right: 10, left: -10, bottom: 25 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis dataKey="reason" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} angle={-15} textAnchor="end" />
                      <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} unit="%" />
                      <Tooltip formatter={(v: any) => [`${v}%`, 'Share of Rejects']} contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }} />
                      <Bar dataKey="share" fill="#DC2626" radius={[3, 3, 0, 0]} maxBarSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Hold Batches: <strong className="text-emerald-800">0 Active Quarantine</strong></span>
                <span>Testing Standard: <strong>IS 15495 / ASTM D374</strong></span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Batch Clearance Metrics</h2>
              <p className="text-xs text-neutral-500 mb-3">Incoming & dispatch release rates</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Total Batches Tested:</span>
                  <span className="font-bold text-neutral-900 font-mono">128 Batches</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Direct Clearance:</span>
                  <span className="font-bold text-emerald-800 font-mono">127 Batches (99.2%)</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Quarantine & Rework:</span>
                  <span className="font-bold text-neutral-500 font-mono">1 Batch (Released)</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Critical Parameter Compliance</h2>
              <p className="text-xs text-neutral-500 mb-3">Dahi Cup & Tray tolerances</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Wall Thickness (0.45mm):</span>
                  <span className="font-bold text-emerald-800 font-mono">99.1% In-Spec</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Rim Sealing Diameter:</span>
                  <span className="font-bold text-emerald-800 font-mono">98.7% In-Spec</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Cold Drop Impact:</span>
                  <span className="font-bold text-emerald-800 font-mono">100.0% Pass</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Food Grade Certification</h2>
              <p className="text-xs text-neutral-500 mb-3">Regulatory hygiene compliance</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Overall Migration Limit:</span>
                  <span className="font-bold text-emerald-800 font-mono">&lt; 10 mg/dm² (Pass)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Heavy Metals Test:</span>
                  <span className="font-bold text-emerald-800 font-mono">Not Detected</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Audit Status:</span>
                  <span className="font-bold text-emerald-800 font-mono">ISO 22000 Certified</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Financials Analytics */}
      {activeSubTab === 'financials' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Unit Economics & Gross Cost Drivers</h2>
                    <p className="text-xs text-neutral-500">Breakdown of factory manufacturing expenses vs commercial billing</p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 font-mono">
                    Net Margin: 12.2%
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: 'Direct Polymer', percentage: 64.0 },
                        { name: 'Power Utility', percentage: 11.2 },
                        { name: 'Shop Floor Labor', percentage: 8.1 },
                        { name: 'Packaging', percentage: 4.5 },
                        { name: 'Operating Margin', percentage: 12.2 },
                      ]}
                      margin={{ top: 10, right: 10, left: -10, bottom: 25 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} angle={-15} textAnchor="end" />
                      <YAxis tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} unit="%" />
                      <Tooltip formatter={(v: any) => [`${v}% of Billing`, 'Cost Driver']} contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }} />
                      <Bar dataKey="percentage" fill="#181B1F" radius={[3, 3, 0, 0]} maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Total Billing: <strong>₹ {totalSales.toLocaleString('en-IN')}</strong></span>
                <span>Direct Polymer COGS: <strong>₹ {Math.round(totalSales * 0.64).toLocaleString('en-IN')} (64%)</strong></span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Polymer Commodity Benchmark</h2>
                    <p className="text-xs text-neutral-500">Reliance H030SG PP Resin index (₹/kg)</p>
                  </div>
                  <span className="text-[11px] font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-300">
                    ₹ 95.00 / kg
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { month: 'Nov', price: 98.5 },
                        { month: 'Dec', price: 96.2 },
                        { month: 'Jan', price: 94.8 },
                        { month: 'Feb', price: 95.0 },
                        { month: 'Mar', price: 93.5 },
                        { month: 'Apr', price: 95.0 },
                      ]}
                      margin={{ top: 10, right: 10, left: -10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} />
                      <YAxis domain={[90, 102]} tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                      <Tooltip formatter={(v: any) => [`₹ ${v}/kg`, 'PP Resin Rate']} contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: '1px solid #27272A' }} />
                      <Line type="monotone" dataKey="price" stroke="#181B1F" strokeWidth={2.5} dot={{ r: 4, fill: '#181B1F' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                <span>Source: <strong>Reliance Industries IOCL</strong></span>
                <span>Payment Terms: <strong>Advance Cash Discount 1%</strong></span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Direct Polymer Share</h2>
              <p className="text-xs text-neutral-500 mb-3">Primary raw material expense</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Direct Material (PP):</span>
                  <span className="font-bold text-neutral-900 font-mono">₹ {Math.round(totalSales * 0.64).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">% of Revenue:</span>
                  <span className="font-bold text-neutral-900 font-mono">64.0%</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Variance:</span>
                  <span className="font-bold text-emerald-800 font-mono">-1.2% (Favorable)</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Power Utility Cost</h2>
              <p className="text-xs text-neutral-500 mb-3">MSEDCL industrial HT tariff</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">Electricity Billing:</span>
                  <span className="font-bold text-neutral-900 font-mono">₹ {Math.round(totalSales * 0.112).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">% of Gross Revenue:</span>
                  <span className="font-bold text-neutral-800 font-mono">11.2%</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Energy Consumption:</span>
                  <span className="font-bold text-neutral-700 font-mono">8,600 kWh</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
              <h2 className="text-sm font-bold text-neutral-900 mb-1">Statutory Tax Liability</h2>
              <p className="text-xs text-neutral-500 mb-3">GST collections and input tax credit</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">CGST (9%):</span>
                  <span className="font-bold text-neutral-900 font-mono">₹ 43,650</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-600">SGST (9%):</span>
                  <span className="font-bold text-neutral-900 font-mono">₹ 43,650</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-neutral-600">Total Tax Liability:</span>
                  <span className="font-bold text-neutral-900 font-mono text-sm">₹ 87,300</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 5. Subtab Specific Operational Table */}
      <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-2xs">
        <div className="p-4 border-b border-[#E5E5E3] flex items-center justify-between bg-[#FAFAF9]">
          <div>
            <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
              {activeSubTab === 'sales' && 'Commercial Accounts Ledger'}
              {activeSubTab === 'production' && 'Machine Line Daily Output & Scrappage'}
              {activeSubTab === 'inventory' && 'Inventory Valuation & Reorder Thresholds'}
              {activeSubTab === 'quality' && 'Quality Inspection Batch Clearance Log'}
              {activeSubTab === 'financials' && 'Unit Economics & Material Cost Breakdown'}
            </h3>
            <p className="text-[11px] text-neutral-500">
              Filtered records for {plantFilter} • Status: {statusFilter}
            </p>
          </div>
          <span className="text-xs font-medium text-neutral-600 bg-white px-2.5 py-1 rounded border border-[#E5E5E3]">
            Active Subtab: <strong className="capitalize text-neutral-900">{activeSubTab}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          {activeSubTab === 'sales' && (
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Client Name</th>
                  <th className="py-3 px-4">Plant Sourced</th>
                  <th className="py-3 px-4 text-right">Invoiced Amount</th>
                  <th className="py-3 px-4 text-center">Fulfillment Rate</th>
                  <th className="py-3 px-4 text-right">Payment Terms</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3]">
                {salesByCustomer.map((c: any, idx: number) => (
                  <tr key={idx} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-semibold text-neutral-900">{c.customer}</td>
                    <td className="py-3 px-4 text-neutral-600">{plantFilter.includes('Plant 2') ? 'Plant 2 - Injection' : 'Plant 1 - Thermoforming'}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">
                      ₹ {c.sales.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {96 + (idx % 4)}% On-Time
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-neutral-600 font-mono">Net 30 Days</td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-medium text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-300">
                        {statusFilter === 'All Status' ? 'Active' : statusFilter}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeSubTab === 'production' && (
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Production Date</th>
                  <th className="py-3 px-4">Operating Plant</th>
                  <th className="py-3 px-4 text-right">Planned Target</th>
                  <th className="py-3 px-4 text-right">Actual Good Output</th>
                  <th className="py-3 px-4 text-right">Scrap Rate</th>
                  <th className="py-3 px-4 text-center">Shift Run</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3]">
                {productionOutput.map((p: any, idx: number) => {
                  const scrapPct = (((p.planned - p.actual) / (p.planned || 1)) * 100).toFixed(1);
                  return (
                    <tr key={idx} className="hover:bg-[#FAFAF9] transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-neutral-900">{p.date} 2025</td>
                      <td className="py-3 px-4 text-neutral-700">{plantFilter}</td>
                      <td className="py-3 px-4 text-right font-mono text-neutral-600">{p.planned.toLocaleString('en-IN')} pcs</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">{p.actual.toLocaleString('en-IN')} pcs</td>
                      <td className="py-3 px-4 text-right font-mono text-amber-800">{Math.max(0, Number(scrapPct))}%</td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-[11px] text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded">
                          Shift A + B (16 hrs)
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeSubTab === 'inventory' && (
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Asset Class</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4 text-right">Book Valuation (₹)</th>
                  <th className="py-3 px-4 text-right">Share of Capital</th>
                  <th className="py-3 px-4">Primary Storage Location</th>
                  <th className="py-3 px-4 text-center">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3]">
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-neutral-900">Raw Material Polymer Resins</td>
                  <td className="py-3 px-4 text-neutral-600">A-Class (High Value Resins & Masterbatch)</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">
                    ₹ {stockValuation.rawMaterials.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-700">
                    {((stockValuation.rawMaterials / (stockValuation.total || 1)) * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-neutral-600">Central Silo & RM Bay 1</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Verified
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-neutral-900">Finished Goods Packed Inventory</td>
                  <td className="py-3 px-4 text-neutral-600">B-Class (Packaged Dahi Cups & Trays)</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">
                    ₹ {stockValuation.finishedGoods.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-700">
                    {((stockValuation.finishedGoods / (stockValuation.total || 1)) * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-slate-600">Dispatch FG Staging Yard</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Verified
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          )}

          {activeSubTab === 'quality' && (
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Inspection Parameter</th>
                  <th className="py-3 px-4">Standard Protocol</th>
                  <th className="py-3 px-4 text-right">Tolerance</th>
                  <th className="py-3 px-4 text-right">Avg Measured</th>
                  <th className="py-3 px-4 text-center">Pass Rate</th>
                  <th className="py-3 px-4 text-center">Hold Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3]">
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-neutral-900">Wall Thickness (200ml Dahi Cup)</td>
                  <td className="py-3 px-4 text-neutral-600">IS 15495 / ASTM D374</td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-600">0.45 ± 0.03 mm</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">0.46 mm</td>
                  <td className="py-3 px-4 text-center text-emerald-800 font-bold">99.1%</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Clear</span>
                  </td>
                </tr>
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-neutral-900">Rim Diameter & Sealing Flatness</td>
                  <td className="py-3 px-4 text-neutral-600">Optical Comparator Spec</td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-600">80.0 ± 0.2 mm</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">80.05 mm</td>
                  <td className="py-3 px-4 text-center text-emerald-800 font-bold">98.7%</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Clear</span>
                  </td>
                </tr>
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-neutral-900">Drop Impact Resistance Test</td>
                  <td className="py-3 px-4 text-neutral-600">1.2m Free Fall @ 4°C</td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-600">0 Cracks / 20 samples</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">0 Cracks</td>
                  <td className="py-3 px-4 text-center text-emerald-800 font-bold">100.0%</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Clear</span>
                  </td>
                </tr>
              </tbody>
            </table>
          )}

          {activeSubTab === 'financials' && (
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Financial Metric</th>
                  <th className="py-3 px-4">Cost Driver</th>
                  <th className="py-3 px-4 text-right">Period Gross Value</th>
                  <th className="py-3 px-4 text-right">% of Revenue</th>
                  <th className="py-3 px-4">Variance vs Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3]">
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-neutral-900">Total B2B Net Realization</td>
                  <td className="py-3 px-4 text-neutral-600">Sales Invoices Dispatched</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">
                    ₹ {totalSales.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-700">100.0%</td>
                  <td className="py-3 px-4 text-emerald-800 font-semibold">+4.2% vs target</td>
                </tr>
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-neutral-900">Direct Polymer Material (COGS)</td>
                  <td className="py-3 px-4 text-neutral-600">Reliance H030SG PP Resin</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">
                    ₹ {Math.round(totalSales * 0.64).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-700">64.0%</td>
                  <td className="py-3 px-4 text-neutral-600 font-mono">-1.2% (Resin price drop)</td>
                </tr>
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-neutral-900">Electricity & Power Utility</td>
                  <td className="py-3 px-4 text-neutral-600">MSEDCL Industrial HT-1 Tariff</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-neutral-900">
                    ₹ {Math.round(totalSales * 0.09).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-neutral-700">9.0%</td>
                  <td className="py-3 px-4 text-emerald-800 font-semibold">Optimal Power Factor (0.99)</td>
                </tr>
                <tr className="hover:bg-[#FAFAF9]">
                  <td className="py-3 px-4 font-semibold text-emerald-800">Net Manufacturing Contribution Margin</td>
                  <td className="py-3 px-4 text-neutral-600">Gross Margin after Direct Costs</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                    ₹ {Math.round(totalSales * 0.27).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-emerald-800 font-bold">27.0%</td>
                  <td className="py-3 px-4 text-emerald-800 font-semibold">Healthy Operating Margin</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
