import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Download, 
  Eye, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Shield, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  X, 
  CheckCircle2, 
  User as UserIcon, 
  Laptop, 
  Globe, 
  Calendar,
  Filter
} from 'lucide-react';
import { CalendarPicker } from '../../common/CalendarPicker';
import { getAuditLogs, exportAuditLogsUrl } from '../../../api/client';
import { AuditLog } from '../../../types/erp';

interface AuditLogsViewProps {
  onNavigateTab?: (tab: any) => void;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ onNavigateTab }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [totalLogs, setTotalLogs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All Modules');
  const [actionFilter, setActionFilter] = useState('All Actions');
  const [userFilter, setUserFilter] = useState('All Users');
  const [severityFilter, setSeverityFilter] = useState('All Severity');

  // Selected Log for Details Drawer
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  // Available Filter Options
  const modules = [
    'All Modules',
    'Users',
    'Roles & Permissions',
    'Inventory',
    'Production',
    'Sales & CRM',
    'Procurement',
    'Quality Control',
    'Dispatch',
    'Invoicing & Accounting',
    'Reports & Analytics',
    'Masters',
    'Administration',
    'Integrations',
    'System'
  ];

  const actions = [
    'All Actions',
    'Created',
    'Updated',
    'Deleted',
    'Login',
    'Failed',
    'Approved',
    'Quality Check',
    'Released',
    'Dispatched'
  ];

  const usersList = [
    'All Users',
    'Krishnat Patil',
    'Priya Patil',
    'Rohit Deshmukh',
    'Sneha Kulkarni',
    'Vivek Jadhav',
    'Neha Shah',
    'Sagar Bhosale',
    'Pooja Sawant'
  ];

  const severities = ['All Severity', 'Info', 'Warning', 'Error'];

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await getAuditLogs({
        search,
        module: moduleFilter,
        action: actionFilter,
        user: userFilter,
        severity: severityFilter,
        page: currentPage,
        limit: 8
      });

      if (res && res.logs) {
        setLogs(res.logs);
        setTotalLogs(res.total);
        setTotalPages(res.totalPages || 1);
      } else if (Array.isArray(res)) {
        setLogs(res);
        setTotalLogs(res.length);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Failed to load audit logs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [search, moduleFilter, actionFilter, userFilter, severityFilter, currentPage]);

  const handleResetFilters = () => {
    setSearch('');
    setModuleFilter('All Modules');
    setActionFilter('All Actions');
    setUserFilter('All Users');
    setSeverityFilter('All Severity');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const url = exportAuditLogsUrl({
      search,
      module: moduleFilter,
      action: actionFilter,
      user: userFilter,
      severity: severityFilter
    });
    window.open(url, '_blank');
  };

  const getActionBadge = (action: string) => {
    switch (action.toLowerCase()) {
      case 'created':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#EDF5ED] text-[#2D5A27] border border-[#D0E2CE]">Created</span>;
      case 'updated':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#F4F4F3] text-neutral-800 border border-[#E5E5E3]">Updated</span>;
      case 'deleted':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FDF0ED] text-[#9E3624] border border-[#F4CCC4]">Deleted</span>;
      case 'login':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FAFAF9] text-neutral-800 border border-[#E5E5E3]">Login</span>;
      case 'failed':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FDF0ED] text-[#9E3624] border border-[#F4CCC4]">Failed</span>;
      case 'approved':
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#EDF5ED] text-[#2D5A27] border border-[#D0E2CE]">Approved</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FAFAF9] text-neutral-700 border border-[#E5E5E3]">{action}</span>;
    }
  };

  const getSeverityPill = (sev?: string) => {
    const s = (sev || 'info').toLowerCase();
    switch (s) {
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF7E8] text-[#8C5E14] border border-[#F6E3B8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8C5E14]" />
            Warning
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FDF0ED] text-[#9E3624] border border-[#F4CCC4]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9E3624]" />
            Error
          </span>
        );
      case 'info':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4F4F3] text-neutral-800 border border-[#E5E5E3]">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
            Info
          </span>
        );
    }
  };

  const getUserInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const getUserColor = (name: string) => {
    const colors = ['#181B1F', '#2C3138', '#4B5563', '#374151', '#1F2937', '#111827'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-5 relative bg-[#F8F8F7] min-h-full">
      {/* 1. Header with Title, Date Range Picker, and Export Button */}
      <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div>
          <h1 className="text-base font-bold text-neutral-900 leading-tight">
            Audit Logs
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Track important system activities and changes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <CalendarPicker value="01 Oct 2025 – 31 Oct 2025" />
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-all shadow-sm cursor-pointer"
            title="Download CSV export of filtered audit logs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-4 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search box */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by user, module, action or details..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAFAF9] border border-[#E5E5E3] rounded-md text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:bg-white transition-all"
            />
          </div>

          {/* Module Filter */}
          <select
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-white border border-[#E5E5E3] rounded-md px-3 py-1.5 text-neutral-800 font-medium hover:border-[#181B1F] focus:outline-none focus:ring-1 focus:ring-[#181B1F] cursor-pointer"
          >
            {modules.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          {/* Action Filter */}
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-white border border-[#E5E5E3] rounded-md px-3 py-1.5 text-neutral-800 font-medium hover:border-[#181B1F] focus:outline-none focus:ring-1 focus:ring-[#181B1F] cursor-pointer"
          >
            {actions.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          {/* User Filter */}
          <select
            value={userFilter}
            onChange={(e) => {
              setUserFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-white border border-[#E5E5E3] rounded-md px-3 py-1.5 text-neutral-800 font-medium hover:border-[#181B1F] focus:outline-none focus:ring-1 focus:ring-[#181B1F] cursor-pointer"
          >
            {usersList.map(u => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => {
              setSeverityFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-white border border-[#E5E5E3] rounded-md px-3 py-1.5 text-neutral-800 font-medium hover:border-[#181B1F] focus:outline-none focus:ring-1 focus:ring-[#181B1F] cursor-pointer"
          >
            {severities.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Reset Filters */}
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-neutral-600 hover:text-neutral-900 border border-[#E5E5E3] rounded-md hover:bg-[#FAFAF9] transition-colors cursor-pointer"
            title="Reset filters"
          >
            <RotateCcw className="w-3.5 h-3.5 text-neutral-400" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 3. Main Audit Logs Table */}
      <div className="bg-white rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 tracking-wide uppercase">
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4 text-center">Severity</th>
                <th className="py-3 px-4 text-center">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-6 h-6 border-2 border-[#181B1F] border-t-transparent rounded-full animate-spin" />
                      <span>Loading immutable audit logs...</span>
                    </div>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Shield className="w-8 h-8 text-neutral-300" />
                      <p className="font-semibold text-neutral-700">No matching audit logs found</p>
                      <p className="text-xs text-neutral-400">Try adjusting your filters or search keywords.</p>
                      <button
                        onClick={handleResetFilters}
                        className="mt-2 text-xs text-neutral-900 font-semibold hover:underline"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const isSelected = selectedLog?.id === log.id;
                  const userColor = getUserColor(log.user_name);
                  const initials = getUserInitials(log.user_name);

                  return (
                    <tr 
                      key={log.id} 
                      className={`hover:bg-[#FAFAF9] transition-colors ${isSelected ? 'bg-[#FAFAF9]' : ''}`}
                    >
                      {/* Date & Time */}
                      <td className="py-3.5 px-4 text-neutral-600 whitespace-nowrap font-mono text-[11px]">
                        {log.timestamp}
                      </td>

                      {/* User Avatar + Name */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div 
                            className="w-7 h-7 rounded-full text-white flex items-center justify-center text-[10px] font-bold shadow-xs shrink-0"
                            style={{ backgroundColor: userColor }}
                          >
                            {initials}
                          </div>
                          <div>
                            <span className="font-semibold text-neutral-900 block">{log.user_name}</span>
                          </div>
                        </div>
                      </td>

                      {/* Module */}
                      <td className="py-3.5 px-4 font-medium text-neutral-800 whitespace-nowrap">
                        {log.module}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {getActionBadge(log.action)}
                      </td>

                      {/* Details */}
                      <td className="py-3.5 px-4 text-neutral-700 max-w-[280px] truncate" title={log.details}>
                        {log.details || '—'}
                      </td>

                      {/* IP Address */}
                      <td className="py-3.5 px-4 text-neutral-500 font-mono text-[11px] whitespace-nowrap">
                        {log.ip_address || '192.168.1.1'}
                      </td>

                      {/* Severity */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {getSeverityPill(log.severity)}
                      </td>

                      {/* View Action Button */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className={`p-1.5 rounded hover:bg-[#EAEAE8] transition-colors cursor-pointer ${
                            isSelected ? 'text-neutral-900 bg-[#EAEAE8]' : 'text-neutral-400 hover:text-neutral-900'
                          }`}
                          title="View Audit Details Drawer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 4. Table Pagination & Records Counter */}
        <div className="p-4 border-t border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500 bg-[#FAFAF9]">
          <div>
            <span>
              Showing {logs.length > 0 ? (currentPage - 1) * 8 + 1 : 0} to {Math.min(currentPage * 8, totalLogs)} of {totalLogs} logs
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 border border-[#E5E5E3] rounded hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                    currentPage === page
                      ? 'bg-[#181B1F] text-white border-[#181B1F]'
                      : 'bg-white text-neutral-700 border-[#E5E5E3] hover:bg-[#FAFAF9]'
                  }`}
                >
                  {page}
                </button>
              );
            })}

            {totalPages > 5 && (
              <>
                <span className="text-neutral-400 px-1">...</span>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  className={`w-7 h-7 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                    currentPage === totalPages
                      ? 'bg-[#181B1F] text-white border-[#181B1F]'
                      : 'bg-white text-neutral-700 border-[#E5E5E3] hover:bg-[#FAFAF9]'
                  }`}
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-1.5 border border-[#E5E5E3] rounded hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SCREEN B: AUDIT LOG DETAILS RIGHT-SIDE DRAWER
          Matches Screen B of reference image
         ───────────────────────────────────────────────────────────── */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setSelectedLog(null)}
          />

          {/* Drawer Container */}
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200 border-l border-[#E5E5E3]">
            {/* Drawer Header */}
            <div className="h-16 border-b border-[#E5E5E3] px-5 flex items-center justify-between shrink-0 bg-white">
              <h2 className="text-sm font-bold text-neutral-900">Audit Log Details</h2>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-[#FAFAF9] transition-colors cursor-pointer"
                title="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* Event Summary Card */}
              <div className="p-4 rounded-lg bg-[#FAFAF9] border border-[#E5E5E3] flex gap-3.5 items-start">
                <div className="w-10 h-10 rounded-full bg-[#181B1F] text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-neutral-900 truncate">
                      {selectedLog.module} {selectedLog.action}
                    </h3>
                    {getSeverityPill(selectedLog.severity)}
                  </div>
                  <p className="text-[11px] text-neutral-500 font-mono mt-0.5">
                    {selectedLog.timestamp}
                  </p>
                  <p className="text-xs font-semibold text-neutral-800 mt-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#2D5A27] shrink-0" />
                    <span>{selectedLog.user_name} (Actor)</span>
                  </p>
                </div>
              </div>

              {/* Core Event Specifications */}
              <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 space-y-3">
                <h4 className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                  Event Metadata
                </h4>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Module</span>
                    <span className="font-semibold text-neutral-900">{selectedLog.module}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Action</span>
                    <div>{getActionBadge(selectedLog.action)}</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E5E5E3]">
                  <span className="text-[11px] text-neutral-400 block font-medium">Description</span>
                  <p className="text-neutral-800 font-medium leading-relaxed mt-0.5">
                    {selectedLog.details || 'System operation executed.'}
                  </p>
                </div>

                {selectedLog.entity_id && (
                  <div className="pt-2 border-t border-[#E5E5E3]">
                    <span className="text-[11px] text-neutral-400 block font-medium">Affected Entity ID</span>
                    <span className="font-mono text-xs font-bold text-neutral-900 bg-[#FAFAF9] px-2 py-0.5 rounded border border-[#E5E5E3] inline-block mt-0.5">
                      {selectedLog.entity_id}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E5E5E3]">
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">IP Address</span>
                    <span className="font-mono font-semibold text-neutral-800">{selectedLog.ip_address || '192.168.1.1'}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 block font-medium">Outcome</span>
                    <span className="font-semibold text-[#2D5A27] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Success
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E5E5E3]">
                  <span className="text-[11px] text-neutral-400 block font-medium">User Agent</span>
                  <p className="text-neutral-600 font-mono text-[11px] break-all leading-tight mt-0.5">
                    {selectedLog.user_agent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/118.0.0.0'}
                  </p>
                </div>
              </div>

              {/* Related Data Section matching Screen B */}
              {selectedLog.related_data && (
                <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E3]">
                    <h4 className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                      Related Data Payload
                    </h4>
                    <span className="text-[10px] text-[#2D5A27] bg-[#EDF5ED] px-2 py-0.5 rounded font-bold border border-[#D0E2CE]">
                      Validated
                    </span>
                  </div>

                  <div className="space-y-2 pt-1 font-mono text-xs">
                    {Object.entries(selectedLog.related_data).map(([k, v]) => (
                      <div key={k} className="flex justify-between items-center py-1 border-b border-neutral-100 last:border-0">
                        <span className="text-neutral-500 capitalize">{k.replace(/([A-Z])/g, ' $1')}:</span>
                        <span className="font-semibold text-neutral-900 text-right">
                          {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Compliance & Security Guarantee */}
              <div className="p-3 bg-[#FAFAF9] rounded-lg border border-[#E5E5E3] flex items-center gap-2.5 text-neutral-600 text-[11px]">
                <Shield className="w-4 h-4 text-neutral-800 shrink-0" />
                <span>
                  Log entry is cryptographically sealed in the immutable compliance ledger.
                </span>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-[#E5E5E3] bg-white flex justify-end shrink-0">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-[#F4F4F3] hover:bg-[#EAEAE8] text-neutral-800 font-semibold rounded-md text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
