import React, { useEffect, useState } from 'react';
import { 
  ShoppingCart, 
  Factory, 
  Package, 
  AlertTriangle, 
  Truck, 
  ArrowRight, 
  Clock, 
  FileText,
  Building2
} from 'lucide-react';
import { MetricCard } from '../../common/MetricCard';
import { StatusBadge } from '../../common/StatusBadge';
import { CalendarPicker } from '../../common/CalendarPicker';
import { getDashboardOverview } from '../../../api/client';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

interface DashboardViewProps {
  dateFilter?: string;
  onNavigateTab: (tab: any) => void;
}

const DEFAULT_DASHBOARD_DATA = {
  range: 'Last 7 Days',
  dateRangeText: '15 Apr 2025 – 21 Apr 2025',
  chartSubtitle: 'Planned vs Actual Units (Daily)',
  metrics: {
    openSalesOrders: { count: 42, amount: 248000, subtext: '+6% vs last week' },
    productionInProgress: { count: 28430, units: 86500, subtext: '94% of plan' },
    rawMaterialStockValue: { value: 18600000, subtext: '-3.2% vs last week' },
    qualityHolds: { count: 3, subtext: '1,250 kg affected' },
    readyToDispatch: { count: 11, units: 128500, subtext: '4 due today' }
  },
  productionOutput: [
    { date: 'Thu', planned: 24000, actual: 23200 },
    { date: 'Fri', planned: 28000, actual: 27500 },
    { date: 'Sat', planned: 26000, actual: 25800 },
    { date: 'Sun', planned: 30000, actual: 28900 },
    { date: 'Mon', planned: 22000, actual: 21500 },
    { date: 'Tue', planned: 32000, actual: 31000 },
    { date: 'Wed', planned: 25000, actual: 24400 }
  ],
  machineStatus: { total: 8, running: 5, idle: 1, maintenance: 1, breakdown: 1 },
  inventoryAlerts: [
    { id: 'MAT-009', material_code: 'RM-009', material_name: 'PP homopolymer', supplier: 'Supplier A', current_stock: 2100, reorder_level: 3000, lead_time: '2 days', status: 'Reorder now' },
    { id: 'MAT-002', material_code: 'RM-002', material_name: 'HIPS sheet 0.8 mm', supplier: 'Supplier B', current_stock: 3800, reorder_level: 4000, lead_time: '5 days', status: 'Low stock' },
    { id: 'MAT-008', material_code: 'RM-008', material_name: 'PET granules', supplier: 'Supplier C', current_stock: 1450, reorder_level: 1500, lead_time: '4 days', status: 'OK' },
    { id: 'MAT-001', material_code: 'RM-001', material_name: 'LDPE granules', supplier: 'Supplier D', current_stock: 4200, reorder_level: 3000, lead_time: '3 days', status: 'OK' }
  ],
  orderPipeline: { enquiry: 10, quotation: 14, confirmed: 42, production: 27, qualityCheck: 3, dispatched: 11 },
  recentActivity: [
    { id: 'ACT-1', title: 'PO-1023 received from Supplier A', time: '2h ago', type: 'procurement' },
    { id: 'ACT-2', title: 'Production started for WO-0045 (LDPE Film)', time: '3h ago', type: 'production' },
    { id: 'ACT-3', title: 'Quality hold raised for Batch B-0015', time: '4h ago', type: 'quality' },
    { id: 'ACT-4', title: 'User Krishnat Patil updated Inventory specs', time: '5h ago', type: 'admin' },
    { id: 'ACT-5', title: 'Invoice INV-2025-0416 generated for Shree Packaging', time: '6h ago', type: 'finance' }
  ]
};

export const DashboardView: React.FC<DashboardViewProps> = ({ dateFilter = 'Last 7 Days', onNavigateTab }) => {
  const [data, setData] = useState<any>(DEFAULT_DASHBOARD_DATA);
  const [loading, setLoading] = useState(false);

  const loadData = async (filter: string) => {
    try {
      setLoading(true);
      const res = await getDashboardOverview(filter);
      if (res && res.metrics) {
        setData((prev: any) => ({
          ...prev,
          ...res,
          metrics: {
            ...prev.metrics,
            ...res.metrics,
            openSalesOrders: {
              ...prev.metrics.openSalesOrders,
              count: res.metrics.openSalesOrders?.count ?? prev.metrics.openSalesOrders.count,
              amount: res.metrics.openSalesOrders?.amount ?? prev.metrics.openSalesOrders.amount,
            },
            productionInProgress: {
              ...prev.metrics.productionInProgress,
              count: res.metrics.productionInProgress?.units ? Math.round(res.metrics.productionInProgress.units / 3) : 28430,
              units: res.metrics.productionInProgress?.units ?? prev.metrics.productionInProgress.units,
            },
            rawMaterialStockValue: {
              ...prev.metrics.rawMaterialStockValue,
              value: res.metrics.rawMaterialStockValue?.value ?? prev.metrics.rawMaterialStockValue.value,
            },
            qualityHolds: {
              ...prev.metrics.qualityHolds,
              count: res.metrics.qualityHolds?.count ?? prev.metrics.qualityHolds.count,
            },
            readyToDispatch: {
              ...prev.metrics.readyToDispatch,
              count: res.metrics.readyToDispatch?.count ?? prev.metrics.readyToDispatch.count,
            }
          }
        }));
      }
    } catch (err: any) {
      console.warn('Dashboard sync:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(dateFilter);
  }, [dateFilter]);

  const { metrics, productionOutput, machineStatus, inventoryAlerts, orderPipeline, recentActivity } = data;

  // Machine Availability Donut palette matching reference: Olive, Charcoal, Amber, Rust
  const machinePieData = [
    { name: 'Running', value: machineStatus?.running || 5, color: '#2D5A27' },
    { name: 'Idle', value: machineStatus?.idle || 1, color: '#71717A' },
    { name: 'Breakdown', value: machineStatus?.breakdown || 1, color: '#9E3624' },
    { name: 'Changeover', value: machineStatus?.maintenance || 1, color: '#8C5E14' },
  ].filter(entry => entry.value > 0);

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-5 bg-[#F8F8F7] text-[#141619]">
      {/* 1. Header Greeting Bar matching Screen 1 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-neutral-900 tracking-tight">Welcome Back Mr. Krishnat</h1>
          <p className="text-xs text-neutral-500 mt-0.5">Here's what's happening at Maruti Polymers today.</p>
        </div>

        <div className="flex items-center gap-2.5">
          <CalendarPicker value={data.dateRangeText || "15 Oct – 21 Oct 2025"} />
          <span className="text-xs font-medium text-neutral-700 bg-white border border-[#E5E5E3] px-3 py-1.5 rounded-md shadow-xs">
            Shift: General • {dateFilter}
          </span>
        </div>
      </div>

      {/* 2. Top 5 Metric Cards matching Screen 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Open Sales Orders</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1 tracking-tight">
            {metrics.openSalesOrders.count}
          </p>
          <p className="text-[11px] font-medium text-[#2D5A27] mt-1 flex items-center gap-1">
            <span>+6%</span> <span className="text-neutral-400 font-normal">vs last week</span>
          </p>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Output (kg)</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1 tracking-tight">
            {metrics.productionInProgress.count.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] font-medium text-[#2D5A27] mt-1 flex items-center gap-1">
            <span>94%</span> <span className="text-neutral-400 font-normal">of plan</span>
          </p>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Raw Material Value</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1 tracking-tight">
            ₹ {(metrics.rawMaterialStockValue.value / 10000000).toFixed(2)} Cr
          </p>
          <p className="text-[11px] font-medium text-[#9E3624] mt-1 flex items-center gap-1">
            <span>-3.2%</span> <span className="text-neutral-400 font-normal">vs last week</span>
          </p>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Quality Holds</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1 tracking-tight">
            {metrics.qualityHolds.count}
          </p>
          <p className="text-[11px] font-medium text-[#8C5E14] mt-1 flex items-center gap-1">
            <span>1,250 kg</span> <span className="text-neutral-400 font-normal">affected</span>
          </p>
        </div>

        <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 shadow-xs">
          <p className="text-xs font-medium text-neutral-500">Dispatch Ready</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1 tracking-tight">
            {metrics.readyToDispatch.count}
          </p>
          <p className="text-[11px] font-medium text-neutral-600 mt-1 flex items-center gap-1">
            <span>4</span> <span className="text-neutral-400 font-normal">due today</span>
          </p>
        </div>
      </div>

      {/* 3. Middle Row: Production Output (Bar) + Machine Availability (Donut) + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Production Output Chart */}
        <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-neutral-900">Production Output</h2>
              <p className="text-xs text-neutral-500">{data.chartSubtitle || 'Planned vs Actual Units (Daily)'}</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-neutral-600">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[#CBD5E1]"></span> Planned</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-[#181B1F]"></span> Actual</span>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productionOutput} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEEEEC" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} />
                <YAxis 
                  tick={{ fontSize: 11, fill: '#71717A' }} 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(val) => `${val / 1000}k`} 
                />
                <Tooltip 
                  formatter={(val: any) => [`${Number(val).toLocaleString('en-IN')} units`]}
                  contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: 'none' }}
                />
                <Bar dataKey="planned" fill="#CBD5E1" radius={[2, 2, 0, 0]} maxBarSize={14} />
                <Bar dataKey="actual" fill="#181B1F" radius={[2, 2, 0, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Machine Availability Gauge / Donut matching Screen 1 */}
        <div className="lg:col-span-3 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-bold text-neutral-900">Machine Availability</h2>
            <button 
              onClick={() => onNavigateTab('machines')}
              className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer"
            >
              Details
            </button>
          </div>

          <div className="h-40 relative flex items-center justify-center my-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={machinePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={68}
                  paddingAngle={2}
                  dataKey="value"
                  isAnimationActive={true}
                >
                  {machinePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: 'none' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-neutral-900">86%</span>
              <span className="text-[10px] text-neutral-500 font-medium">Overall OEE</span>
            </div>
          </div>

          {/* Status breakdown legend */}
          <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 pt-2 border-t border-neutral-100 text-[11px]">
            <div className="flex items-center gap-1.5 text-neutral-600">
              <span className="w-2 h-2 rounded-full bg-[#2D5A27]"></span>
              <span>Running: <strong className="text-neutral-900">{machineStatus.running}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-neutral-600">
              <span className="w-2 h-2 rounded-full bg-[#71717A]"></span>
              <span>Idle: <strong className="text-neutral-900">{machineStatus.idle}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-neutral-600">
              <span className="w-2 h-2 rounded-full bg-[#9E3624]"></span>
              <span>Breakdown: <strong className="text-neutral-900">{machineStatus.breakdown}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-neutral-600">
              <span className="w-2 h-2 rounded-full bg-[#8C5E14]"></span>
              <span>Changeover: <strong className="text-neutral-900">{machineStatus.maintenance}</strong></span>
            </div>
          </div>
        </div>

        {/* Recent Activity List matching Screen 1 */}
        <div className="lg:col-span-4 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-neutral-900">Recent Activity</h2>
            <button 
              onClick={() => onNavigateTab('audit')}
              className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {recentActivity.map((act: any) => (
              <div key={act.id} className="flex items-start gap-2.5 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-800 mt-1.5 shrink-0"></span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-neutral-800 leading-snug">{act.title}</p>
                </div>
                <span className="text-[10px] text-neutral-400 shrink-0 font-mono">{act.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Bottom Row: Order Pipeline (Left) + Material Shortages Table (Right) matching Screen 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Order Pipeline */}
        <div className="lg:col-span-6 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-neutral-900">Order Pipeline</h2>
              <p className="text-xs text-neutral-500">Live order execution across manufacturing lifecycle</p>
            </div>
            <button 
              onClick={() => onNavigateTab('crm')}
              className="text-[11px] font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
            >
              Enquire to Dispatch &rarr;
            </button>
          </div>

          <div className="py-2 overflow-x-auto">
            <div className="flex items-center justify-between min-w-[500px] px-1">
              {[
                { stage: 'Enquiry', count: orderPipeline.enquiry },
                { stage: 'Quotation', count: orderPipeline.quotation },
                { stage: 'Sales Order', count: orderPipeline.confirmed },
                { stage: 'In Production', count: orderPipeline.production },
                { stage: 'Quality Hold', count: orderPipeline.qualityCheck },
                { stage: 'Dispatch', count: orderPipeline.dispatched },
              ].map((step, idx, arr) => (
                <React.Fragment key={step.stage}>
                  <div className="flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full border border-neutral-300 bg-[#FAFAF9] flex items-center justify-center font-bold text-xs text-neutral-900 shadow-2xs">
                      {step.count}
                    </div>
                    <span className="text-[11px] font-medium text-neutral-600 mt-2">{step.stage}</span>
                  </div>
                  {idx < arr.length - 1 && (
                    <div className="flex-1 h-px bg-neutral-200 mx-2 mb-6"></div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
            <span>Avg Order Turnaround: <strong className="text-neutral-900 font-semibold">4.8 Days</strong></span>
            <span>On-Time Dispatch Rate: <strong className="text-[#2D5A27] font-semibold">96.4%</strong></span>
          </div>
        </div>

        {/* Material Shortages Table matching Screen 1 */}
        <div className="lg:col-span-6 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-neutral-900">Material Shortages</h2>
              <button 
                onClick={() => onNavigateTab('inventory')}
                className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                View all &rarr;
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-500">
                    <th className="py-2 px-2">Material</th>
                    <th className="py-2 px-2">Supplier</th>
                    <th className="py-2 px-2 text-right">On hand</th>
                    <th className="py-2 px-2 text-right">Reorder at</th>
                    <th className="py-2 px-2 text-center">Lead time</th>
                    <th className="py-2 px-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {inventoryAlerts.map((item: any) => (
                    <tr key={item.id} className="hover:bg-[#FAFAF9]">
                      <td className="py-2 px-2 font-medium text-neutral-900 truncate max-w-[120px]">{item.material_name}</td>
                      <td className="py-2 px-2 text-neutral-500">{item.supplier || 'Supplier A'}</td>
                      <td className="py-2 px-2 font-mono text-neutral-800 text-right">{item.current_stock.toLocaleString('en-IN')} kg</td>
                      <td className="py-2 px-2 font-mono text-neutral-500 text-right">{item.reorder_level.toLocaleString('en-IN')} kg</td>
                      <td className="py-2 px-2 text-neutral-500 text-center">{item.lead_time || '3 days'}</td>
                      <td className="py-2 px-2 text-center">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500 mt-2">
            <span className="text-[#9E3624] font-medium">2 below reorder level</span>
            <button
              onClick={() => onNavigateTab('procurement')}
              className="text-xs font-semibold text-neutral-900 hover:underline cursor-pointer"
            >
              Generate purchase order &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
