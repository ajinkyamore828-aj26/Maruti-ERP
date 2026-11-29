import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Cpu, 
  Wrench, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  SlidersHorizontal,
  Power,
  RotateCcw
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  getMachines, 
  addMachine, 
  updateMachineStatus, 
  getDowntimeLogs, 
  recordDowntime, 
  getMachineUtilizationChart 
} from '../../../api/client';
import { Machine, DowntimeLog } from '../../../types/erp';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

export const MachinesView: React.FC<{ globalSearch?: string }> = ({ globalSearch }) => {
  const [activeSubTab, setActiveSubTab] = useState<'machines' | 'schedule' | 'maintenance' | 'downtime'>('machines');
  const [machines, setMachines] = useState<Machine[]>([]);
  const [downtimeLogs, setDowntimeLogs] = useState<DowntimeLog[]>([]);
  const [utilizationChart, setUtilizationChart] = useState<any[]>([]);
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
  const [isAddMachineOpen, setIsAddMachineOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isLogDowntimeOpen, setIsLogDowntimeOpen] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);

  // Forms
  const [newMachine, setNewMachine] = useState({
    machine_code: '',
    machine_name: '',
    type: 'Thermoforming',
    hourly_capacity: '2500'
  });

  const [newStatus, setNewStatus] = useState({
    status: 'Running',
    reason: '',
    remarks: ''
  });

  const [newDowntime, setNewDowntime] = useState({
    machine_id: '',
    reason: '',
    duration_minutes: '60',
    remarks: ''
  });

  const MACHINE_STATUS_MAP: Record<string, string> = {
    'M-01': 'Running',
    'M-02': 'Running',
    'M-03': 'Running',
    'M-04': 'Maintenance',
    'M-05': 'Idle',
    'M-06': 'Breakdown'
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [mRes, dtRes, chartRes] = await Promise.all([
        getMachines({ status: statusFilter, search }),
        getDowntimeLogs(),
        getMachineUtilizationChart({ status: statusFilter, search })
      ]);
      setMachines(mRes);
      setDowntimeLogs(dtRes);
      setUtilizationChart(chartRes);
    } catch (err) {
      console.error('Failed to load machines data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, search]);

  // Client-side instant reactive filtering
  const filteredMachines = machines.filter((m) => {
    const matchesSearch = !search ||
      m.machine_code?.toLowerCase().includes(search.toLowerCase()) ||
      m.machine_name?.toLowerCase().includes(search.toLowerCase()) ||
      m.type?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Dynamically filter utilization chart based on active status filter and search
  const filteredUtilizationChart = utilizationChart.filter((item) => {
    const itemStatus = item.status || MACHINE_STATUS_MAP[item.machine] || 'Running';
    const matchesStatus = statusFilter === 'All Status' || itemStatus === statusFilter;
    const matchesSearch = !search || 
      item.machine?.toLowerCase().includes(search.toLowerCase()) || 
      item.name?.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const avgRunning = filteredUtilizationChart.length > 0 
    ? Math.round(filteredUtilizationChart.reduce((acc, curr) => acc + (curr.running || 0), 0) / filteredUtilizationChart.length)
    : 0;

  const handleAddMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addMachine(newMachine);
      setIsAddMachineOpen(false);
      setNewMachine({
        machine_code: '',
        machine_name: '',
        type: 'Thermoforming',
        hourly_capacity: '2500'
      });
      loadData();
    } catch (err: any) {
      alert(`Error adding machine: ${err.message}`);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMachine) return;
    try {
      await updateMachineStatus(selectedMachine.id, newStatus);
      setIsStatusModalOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error updating machine status: ${err.message}`);
    }
  };

  const handleLogDowntime = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await recordDowntime(newDowntime);
      setIsLogDowntimeOpen(false);
      setNewDowntime({
        machine_id: '',
        reason: '',
        duration_minutes: '60',
        remarks: ''
      });
      loadData();
    } catch (err: any) {
      alert(`Error logging downtime: ${err.message}`);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Subtabs & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] gap-2.5">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'machines', label: 'Machines' },
            { id: 'schedule', label: 'Schedule' },
            { id: 'maintenance', label: 'Maintenance' },
            { id: 'downtime', label: 'Downtime' },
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
            onClick={() => setIsLogDowntimeOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5E5E3] rounded-md bg-white text-neutral-700 hover:bg-[#FAFAF9] transition-colors shadow-2xs cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-neutral-500" />
            <span>Log Downtime</span>
          </button>
          <button
            onClick={() => setIsAddMachineOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Machine</span>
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
              placeholder="Search machine ID or line name..."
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
            className="text-xs border border-[#E5E5E3] rounded-md px-3 py-1.5 bg-white text-neutral-800 font-medium focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
          >
            <option>All Status</option>
            <option>Running</option>
            <option>Maintenance</option>
            <option>Breakdown</option>
            <option>Idle</option>
          </select>

          <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />

          {(statusFilter !== 'All Status' || search) && (
            <button
              onClick={() => {
                setStatusFilter('All Status');
                setSearch('');
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#9E3624] bg-[#FDF0ED] hover:bg-[#FBE5E0] rounded border border-[#F4CCC4] transition-colors"
              title="Reset machine filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. Views based on activeSubTab */}
      {activeSubTab === 'machines' && (
        <>
          {/* Machine Register Table */}
          <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Machine ID</th>
                  <th className="py-3 px-4">Machine Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Utilization</th>
                  <th className="py-3 px-4">Last Maintenance</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E3] text-xs">
                {filteredMachines.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-neutral-500">
                      No machines found matching the selected status or search.
                    </td>
                  </tr>
                ) : (
                  filteredMachines.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{m.machine_code}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{m.machine_name}</td>
                    <td className="py-3 px-4 text-neutral-600">{m.type}</td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-neutral-800">
                      {m.utilization_pct}%
                    </td>
                    <td className="py-3 px-4 text-neutral-500">{m.last_maintenance}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedMachine(m);
                          setNewStatus({ status: m.status, reason: '', remarks: '' });
                          setIsStatusModalOpen(true);
                        }}
                        className="text-xs font-semibold text-neutral-900 hover:underline"
                      >
                        Change Status
                      </button>
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>

          {/* Bottom Split: Machine Utilization Chart (Left) + Recent Downtime (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Machine Utilization Bar Chart */}
            <div className="lg:col-span-7 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">Machine Utilization</h2>
                    <p className="text-xs text-neutral-500">
                      {statusFilter === 'All Status' && !search
                        ? 'Utilization breakdown by operational line (M-01 to M-06)'
                        : `Filtered: ${filteredUtilizationChart.length} line(s) matching "${statusFilter}" ${search ? `• "${search}"` : ''}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-neutral-500 font-medium">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[#2D5A27]"></span> Running</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[#94A3B8]"></span> Idle</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[#8C5E14]"></span> Maint</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-[#9E3624]"></span> Breakdown</span>
                  </div>
                </div>

                {filteredUtilizationChart.length === 0 ? (
                  <div className="h-56 w-full flex flex-col items-center justify-center text-xs text-neutral-500 bg-[#FAFAF9] rounded border border-dashed border-[#E5E5E3]">
                    <AlertTriangle className="w-5 h-5 text-amber-500 mb-1.5" />
                    <p className="font-semibold text-neutral-700">No operational machines match the selected filter</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Status: {statusFilter} {search ? `• Search: "${search}"` : ''}</p>
                  </div>
                ) : (
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={filteredUtilizationChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E3" />
                        <XAxis dataKey="machine" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={{ stroke: '#E5E5E3' }} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} unit="%" />
                        <Tooltip contentStyle={{ backgroundColor: '#181B1F', color: '#FFF', borderRadius: '6px', fontSize: '11px', border: 'none' }} />
                        <Bar dataKey="running" stackId="a" fill="#2D5A27" />
                        <Bar dataKey="idle" stackId="a" fill="#94A3B8" />
                        <Bar dataKey="maintenance" stackId="a" fill="#8C5E14" />
                        <Bar dataKey="breakdown" stackId="a" fill="#9E3624" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E5E5E3] flex items-center justify-between text-xs text-neutral-500">
                <span>Overall Availability: <strong className="text-[#2D5A27]">{avgRunning}%</strong></span>
                <span>Lines Plotted: <strong className="text-neutral-800">{filteredUtilizationChart.length} / 6 Lines</strong></span>
              </div>
            </div>

            {/* Recent Downtime Table */}
            <div className="lg:col-span-5 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-neutral-900">Recent Downtime</h2>
                <span className="text-xs text-neutral-500 font-medium">Logged shop floor events</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 bg-[#FAFAF9]">
                      <th className="py-2.5 px-3">Machine</th>
                      <th className="py-2.5 px-3">Reason</th>
                      <th className="py-2.5 px-3">Duration</th>
                      <th className="py-2.5 px-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E3]">
                    {downtimeLogs.slice(0, 5).map((log) => (
                      <tr key={log.id} className="hover:bg-[#FAFAF9]">
                        <td className="py-2.5 px-3 font-mono font-medium text-neutral-900">{log.machine_code}</td>
                        <td className="py-2.5 px-3 font-medium text-neutral-800">{log.reason}</td>
                        <td className="py-2.5 px-3 font-mono text-neutral-600">
                          {Math.floor(log.duration_minutes / 60)}h {log.duration_minutes % 60}m
                        </td>
                        <td className="py-2.5 px-3 text-neutral-500">{log.recorded_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-3 border-t border-[#E5E5E3] flex items-center justify-between text-xs text-neutral-500">
                <span>Overall Availability: <strong className="text-[#2D5A27]">89.2%</strong></span>
                <span>Total MTBF: <strong className="text-neutral-800">42 hrs</strong></span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Schedule Tab */}
      {activeSubTab === 'schedule' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Shop-Floor Machine Production Schedule</h3>
              <p className="text-[11px] text-neutral-500">Live line allocation, tooling/mold setup, work orders, and shift schedules</p>
            </div>
            <span className="text-xs font-medium text-neutral-700 bg-white px-2.5 py-1 rounded border border-[#E5E5E3]">
              Active Production Lines: <strong className="text-neutral-900">6 Lines Allocated</strong>
            </span>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Line Code</th>
                <th className="py-3 px-4">Machine Name</th>
                <th className="py-3 px-4">Work Order</th>
                <th className="py-3 px-4">Installed Tooling / Mold</th>
                <th className="py-3 px-4">Product Running</th>
                <th className="py-3 px-4">Shift Assignment</th>
                <th className="py-3 px-4 text-right">Target Output</th>
                <th className="py-3 px-4">Operator In-Charge</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredMachines.map((m, idx) => (
                <tr key={m.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{m.machine_code}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{m.machine_name}</td>
                  <td className="py-3 px-4 font-mono text-neutral-900 font-medium">WO-004{5 + idx}</td>
                  <td className="py-3 px-4 font-mono text-neutral-700">{idx % 2 === 0 ? 'MOLD-DH-200' : 'MOLD-TR-04'}</td>
                  <td className="py-3 px-4 font-medium text-neutral-800">{idx % 2 === 0 ? '200ml PP Dahi Cup' : '4-Compartment Meal Tray'}</td>
                  <td className="py-3 px-4 text-neutral-600">
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#F4F4F3] text-neutral-700 border border-[#E5E5E3]">
                      {idx % 3 === 0 ? 'Shift A (06:00 – 14:00)' : idx % 3 === 1 ? 'Shift B (14:00 – 22:00)' : 'Shift C (22:00 – 06:00)'}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                    {(idx % 2 === 0 ? 50000 : 25000).toLocaleString('en-IN')} pcs
                  </td>
                  <td className="py-3 px-4 text-neutral-700">{idx % 2 === 0 ? 'Rohit Deshmukh' : 'Sunil Shinde'}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                      m.status === 'Running' 
                        ? 'text-[#2D5A27] bg-[#EDF5ED] border-[#D0E2CE]' 
                        : m.status === 'Maintenance' 
                        ? 'text-[#8C5E14] bg-[#FFF7E8] border-[#F6E3B8]' 
                        : 'text-neutral-700 bg-neutral-100 border-neutral-200'
                    }`}>
                      {m.status === 'Running' ? 'In Execution' : m.status === 'Maintenance' ? 'Under Service' : 'Scheduled'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Maintenance Tab */}
      {activeSubTab === 'maintenance' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Preventive Maintenance & Calibration Schedule</h3>
              <p className="text-[11px] text-neutral-500">Hydraulic systems, heating coil thermocouples, vacuum pumps, and mold clamps</p>
            </div>
            <button
              onClick={() => setIsStatusModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors shadow-sm"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Log Maintenance Routine</span>
            </button>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Machine ID</th>
                <th className="py-3 px-4">Equipment Name</th>
                <th className="py-3 px-4">Maintenance Task</th>
                <th className="py-3 px-4">Frequency</th>
                <th className="py-3 px-4">Last Serviced</th>
                <th className="py-3 px-4">Next Due Date</th>
                <th className="py-3 px-4">Technician / Vendor</th>
                <th className="py-3 px-4 text-center">Health Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {filteredMachines.map((m, idx) => (
                <tr key={m.id} className="hover:bg-[#FAFAF9] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-neutral-900">{m.machine_code}</td>
                  <td className="py-3 px-4 font-semibold text-neutral-900">{m.machine_name}</td>
                  <td className="py-3 px-4 text-neutral-700">
                    {idx % 3 === 0 ? 'Hydraulic Oil & Seal Overhaul' : idx % 3 === 1 ? 'Heating Element & Thermocouple Calibration' : 'Vacuum Pump & Air Filter Replacement'}
                  </td>
                  <td className="py-3 px-4 text-neutral-600 font-medium">
                    {idx % 2 === 0 ? 'Monthly Routine' : 'Quarterly Overhaul'}
                  </td>
                  <td className="py-3 px-4 text-neutral-500">{m.last_maintenance}</td>
                  <td className="py-3 px-4 font-mono text-neutral-800 font-medium">15 May 2025</td>
                  <td className="py-3 px-4 text-neutral-600">{idx % 2 === 0 ? 'Sanjay Koli (Internal)' : 'KraussMaffei Field Service'}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                      m.status === 'Maintenance' 
                        ? 'text-[#8C5E14] bg-[#FFF7E8] border-[#F6E3B8]' 
                        : 'text-[#2D5A27] bg-[#EDF5ED] border-[#D0E2CE]'
                    }`}>
                      {m.status === 'Maintenance' ? 'Under Service' : 'Good (98%)'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => {
                        setSelectedMachine(m);
                        setNewStatus({ status: 'Maintenance', reason: 'Routine calibration', remarks: '' });
                        setIsStatusModalOpen(true);
                      }}
                      className="text-xs font-semibold text-neutral-900 hover:underline"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Downtime Tab */}
      {activeSubTab === 'downtime' && (
        <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-x-auto shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="px-4 py-3 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Complete Downtime Register & Telemetry</h3>
              <p className="text-[11px] text-neutral-500">Detailed historical and active shop floor breakdown records for OEE analytics</p>
            </div>
            <button
              onClick={() => setIsLogDowntimeOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#181B1F] text-white rounded hover:bg-[#2C3138] transition-colors shadow-sm"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>+ Log Downtime</span>
            </button>
          </div>
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 uppercase tracking-wider">
                <th className="py-3 px-4">Logged Date</th>
                <th className="py-3 px-4">Machine Code</th>
                <th className="py-3 px-4">Downtime Reason</th>
                <th className="py-3 px-4 text-right">Duration</th>
                <th className="py-3 px-4">Operating Shift</th>
                <th className="py-3 px-4">Operator Remarks</th>
                <th className="py-3 px-4 text-center">Resolution Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3] text-xs">
              {downtimeLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500">
                    No downtime incidents recorded in current period.
                  </td>
                </tr>
              ) : (
                downtimeLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAFAF9] transition-colors">
                    <td className="py-3 px-4 text-neutral-500 whitespace-nowrap">{log.recorded_date}</td>
                    <td className="py-3 px-4 font-mono font-medium text-neutral-900">{log.machine_code}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-900">{log.reason}</td>
                    <td className="py-3 px-4 font-mono font-bold text-neutral-900 text-right">
                      {Math.floor(log.duration_minutes / 60)}h {log.duration_minutes % 60}m
                    </td>
                    <td className="py-3 px-4 text-neutral-600 font-medium">Shift A (Morning)</td>
                    <td className="py-3 px-4 text-neutral-600 max-w-xs truncate">{log.remarks || 'Standard line stoppage and restart'}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-medium text-[#2D5A27] bg-[#EDF5ED] px-2 py-0.5 rounded border border-[#D0E2CE]">
                        Resolved
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Add Machine */}
      <Modal
        isOpen={isAddMachineOpen}
        onClose={() => setIsAddMachineOpen(false)}
        title="Add Manufacturing Machine"
        subtitle="Register new thermoforming line, injection molding press, or auxiliary tooling"
      >
        <form onSubmit={handleAddMachine} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Machine Code *</label>
              <input
                type="text"
                required
                placeholder="e.g. M-09"
                value={newMachine.machine_code}
                onChange={(e) => setNewMachine({ ...newMachine, machine_code: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Machine Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Thermoforming Line 3"
                value={newMachine.machine_name}
                onChange={(e) => setNewMachine({ ...newMachine, machine_name: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Type *</label>
              <select
                value={newMachine.type}
                onChange={(e) => setNewMachine({ ...newMachine, type: e.target.value as any })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              >
                <option>Thermoforming</option>
                <option>Injection Molding</option>
                <option>Cutting Tools</option>
                <option>Printing</option>
                <option>Auxiliary</option>
                <option>Utilities</option>
              </select>
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Rated Output (units/hr)</label>
              <input
                type="number"
                value={newMachine.hourly_capacity}
                onChange={(e) => setNewMachine({ ...newMachine, hourly_capacity: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddMachineOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Save Machine
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Change Machine Status */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title={`Update Machine Status: ${selectedMachine?.machine_code}`}
        subtitle={selectedMachine?.machine_name}
      >
        <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Operating Status *</label>
            <select
              value={newStatus.status}
              onChange={(e) => setNewStatus({ ...newStatus, status: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            >
              <option>Running</option>
              <option>Idle</option>
              <option>Maintenance</option>
              <option>Breakdown</option>
            </select>
          </div>

          {(newStatus.status === 'Breakdown' || newStatus.status === 'Maintenance') && (
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Reason / Issue Description *</label>
              <input
                type="text"
                required
                placeholder="e.g. Drive motor overheating or Scheduled fluid check"
                value={newStatus.reason}
                onChange={(e) => setNewStatus({ ...newStatus, reason: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          )}

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Supervisor Notes</label>
            <textarea
              rows={2}
              placeholder="Optional remarks..."
              value={newStatus.remarks}
              onChange={(e) => setNewStatus({ ...newStatus, remarks: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            />
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsStatusModalOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Update Status
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Log Downtime */}
      <Modal
        isOpen={isLogDowntimeOpen}
        onClose={() => setIsLogDowntimeOpen(false)}
        title="Log Machine Downtime"
        subtitle="Record shop floor downtime reason and duration for OEE and maintenance metrics"
      >
        <form onSubmit={handleLogDowntime} className="space-y-4 text-xs">
          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Select Machine *</label>
            <select
              required
              value={newDowntime.machine_id}
              onChange={(e) => setNewDowntime({ ...newDowntime, machine_id: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            >
              <option value="">-- Choose Machine --</option>
              {machines.map((m) => (
                <option key={m.id} value={m.id}>{m.machine_code} - {m.machine_name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Downtime Reason *</label>
              <input
                type="text"
                required
                placeholder="e.g. Mold Setup, Motor issue, Cleaning"
                value={newDowntime.reason}
                onChange={(e) => setNewDowntime({ ...newDowntime, reason: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
            <div>
              <label className="block text-neutral-700 font-semibold mb-1">Duration (minutes) *</label>
              <input
                type="number"
                required
                value={newDowntime.duration_minutes}
                onChange={(e) => setNewDowntime({ ...newDowntime, duration_minutes: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-700 font-semibold mb-1">Remarks</label>
            <input
              type="text"
              placeholder="Corrective actions taken..."
              value={newDowntime.remarks}
              onChange={(e) => setNewDowntime({ ...newDowntime, remarks: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
            />
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsLogDowntimeOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-neutral-600 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium"
            >
              Record Downtime
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
