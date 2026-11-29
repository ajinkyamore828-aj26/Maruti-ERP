import React, { useEffect, useState } from 'react';
import { 
  Settings, 
  Users, 
  Shield, 
  FileText, 
  Network, 
  Plus, 
  CheckCircle2, 
  Lock, 
  Building2,
  Clock,
  Search
} from 'lucide-react';
import { StatusBadge } from '../../common/StatusBadge';
import { Modal } from '../../common/Modal';
import { CalendarPicker } from '../../common/CalendarPicker';
import { 
  getAuditLogs, 
  getSystemSettings, 
  updateSystemSetting, 
  getUsers, 
  addUser, 
  getRoles,
  getDispatches 
} from '../../../api/client';
import { AuditLog, User } from '../../../types/erp';
import { NavItemKey } from '../../layout/Sidebar';
import { UsersManagementView } from './UsersManagementView';
import { RolesPermissionsView } from './RolesPermissionsView';
import { AuditLogsView } from './AuditLogsView';
import { IntegrationsView } from './IntegrationsView';

interface AdminViewProps {
  initialTab?: 'settings' | 'users' | 'roles' | 'audit' | 'integration';
  onNavigateTab?: (tab: NavItemKey) => void;
  globalSearch?: string;
}

export const AdminView: React.FC<AdminViewProps> = ({ initialTab = 'settings', onNavigateTab, globalSearch }) => {
  const [activeSubTab, setActiveSubTab] = useState<'settings' | 'users' | 'roles' | 'audit' | 'integration'>(initialTab);
  const [search, setSearch] = useState('');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    if (globalSearch !== undefined) {
      setSearch(globalSearch);
    }
  }, [globalSearch]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);

  // Form states
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    full_name: '',
    role: 'Production Supervisor',
    phone: '',
    password: ''
  });

  useEffect(() => {
    if (initialTab) {
      setActiveSubTab(initialTab);
    }
  }, [initialTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [aRes, sRes, uRes, rRes, dRes] = await Promise.all([
        getAuditLogs(),
        getSystemSettings(),
        getUsers(),
        getRoles(),
        getDispatches()
      ]);
      const rawAuditLogs = (aRes && (aRes as any).logs) ? (aRes as any).logs : (Array.isArray(aRes) ? aRes : []);
      setAuditLogs(rawAuditLogs);
      setSettings(sRes?.map || {});
      setUsers(Array.isArray(uRes) ? uRes : ((uRes as any)?.users || []));
      setRoles(Array.isArray(rRes) ? rRes : ((rRes as any)?.roles || []));
      setDispatches(Array.isArray(dRes) ? dRes : ((dRes as any)?.dispatches || []));
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveSetting = async (key: string, value: string) => {
    try {
      await updateSystemSetting(key, value);
      setSettings((prev) => ({ ...prev, [key]: value }));
      alert(`Setting '${key}' updated successfully!`);
    } catch (err: any) {
      alert(`Error updating setting: ${err.message}`);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addUser(newUser);
      setIsAddUserOpen(false);
      setNewUser({
        username: '',
        email: '',
        full_name: '',
        role: 'Production Supervisor',
        phone: '',
        password: ''
      });
      loadData();
    } catch (err: any) {
      alert(`Error creating user: ${err.message}`);
    }
  };

  const handleSubTabClick = (tabId: 'settings' | 'users' | 'roles' | 'audit' | 'integration') => {
    setActiveSubTab(tabId);
    if (onNavigateTab) {
      const navMap: Record<string, NavItemKey> = {
        settings: 'admin',
        users: 'users',
        roles: 'roles',
        audit: 'audit',
        integration: 'integrations'
      };
      if (navMap[tabId]) {
        onNavigateTab(navMap[tabId]);
      }
    }
  };

  const filteredDispatches = dispatches.filter((d) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      d.challan_number?.toLowerCase().includes(s) ||
      d.customer_name?.toLowerCase().includes(s) ||
      d.transporter_name?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* 1. Subtabs Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E5E3] gap-2.5">
        <div className="flex gap-2 -mb-px overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'settings', label: 'System Settings' },
            { id: 'users', label: 'Users' },
            { id: 'roles', label: 'Roles & Permissions' },
            { id: 'audit', label: 'Audit Logs' },
            { id: 'integration', label: 'Integration' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleSubTabClick(tab.id as any)}
              className={`py-2.5 px-4 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
                activeSubTab === tab.id
                  ? 'border-[#181B1F] text-[#181B1F]'
                  : 'border-transparent text-[#71717A] hover:text-[#181B1F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeSubTab === 'settings' && (
          <button
            onClick={() => setIsAddUserOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] transition-colors shadow-sm mb-2 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add User</span>
          </button>
        )}
      </div>

      {/* 2. Subtab: System Settings */}
      {activeSubTab === 'settings' && (
        <div className="space-y-6">
          {/* Control Bar with Search & CalendarPicker */}
          <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="flex items-center gap-2 flex-1 max-w-sm">
              <div className="relative w-full">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search admin settings, challans, parameters..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:bg-white"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CalendarPicker value="21 Apr 2025 – 27 Apr 2025" />
            </div>
          </div>

          {/* Main Split Layout matching Screen 10 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Delivery Challans & Tax System Settings */}
            <div className="lg:col-span-6 space-y-6">
              {/* Recent Dispatches / Challans Table */}
              <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                <h2 className="text-sm font-bold text-slate-900 mb-1">Delivery Challans & Dispatches</h2>
                <p className="text-xs text-slate-500 mb-3">Outgoing gate passes and transporter records</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-slate-600">
                        <th className="py-2.5 px-3">Challan No.</th>
                        <th className="py-2.5 px-3">Customer</th>
                        <th className="py-2.5 px-3 text-right">Qty</th>
                        <th className="py-2.5 px-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E3]">
                      {filteredDispatches.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-slate-400">
                            No delivery challans found.
                          </td>
                        </tr>
                      ) : (
                        filteredDispatches.map((d) => (
                          <tr key={d.id} className="hover:bg-[#FAFAF9]">
                            <td className="py-2.5 px-3 font-mono font-semibold text-[#181B1F]">{d.challan_number}</td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900">{d.customer_name}</td>
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-900 text-right">
                              {d.quantity.toLocaleString('en-IN')} pcs
                            </td>
                            <td className="py-2.5 px-3 text-slate-500">{d.dispatch_date}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Plant & GST Configuration Card */}
              <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                <h2 className="text-sm font-bold text-slate-900 mb-1">Company & Tax Configuration</h2>
                <p className="text-xs text-slate-500 mb-4">Official factory registration and statutory GST parameters</p>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">Registered Entity Name</label>
                    <input
                      type="text"
                      defaultValue={settings.company_name || 'Maruti Polymers, Kolhapur'}
                      onBlur={(e) => handleSaveSetting('company_name', e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-md font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-600 font-medium mb-1">GSTIN</label>
                      <input
                        type="text"
                        defaultValue={settings.gstin || '27AABCM8921P1Z4'}
                        onBlur={(e) => handleSaveSetting('gstin', e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-md font-mono font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 font-medium mb-1">State Jurisdiction</label>
                      <input
                        type="text"
                        defaultValue={settings.state_code || '27 (Maharashtra)'}
                        onBlur={(e) => handleSaveSetting('state_code', e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 font-medium mb-1">Plant Manufacturing Address</label>
                    <input
                      type="text"
                      defaultValue={settings.plant_address || 'Plot No. C-14, MIDC Shiroli, Kolhapur, Maharashtra - 416122'}
                      onBlur={(e) => handleSaveSetting('plant_address', e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div>
                      <label className="block text-slate-500 text-[11px] mb-1">Default CGST</label>
                      <input
                        type="text"
                        defaultValue="9.0%"
                        disabled
                        className="w-full px-2 py-1 bg-slate-50 border border-[#E5E5E3] rounded text-slate-600 font-mono text-center"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 text-[11px] mb-1">Default SGST</label>
                      <input
                        type="text"
                        defaultValue="9.0%"
                        disabled
                        className="w-full px-2 py-1 bg-slate-50 border border-[#E5E5E3] rounded text-slate-600 font-mono text-center"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 text-[11px] mb-1">Default IGST</label>
                      <input
                        type="text"
                        defaultValue="18.0%"
                        disabled
                        className="w-full px-2 py-1 bg-slate-50 border border-[#E5E5E3] rounded text-slate-600 font-mono text-center"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Live Audit Logs Panel matching Screen 10 */}
            <div className="lg:col-span-6 bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E3] mb-4">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#181B1F]" />
                    <h2 className="text-sm font-bold text-slate-900">Audit Logs Preview</h2>
                  </div>
                  <button
                    onClick={() => handleSubTabClick('audit')}
                    className="text-[11px] text-[#181B1F] hover:underline font-medium cursor-pointer"
                  >
                    View All Logs &rarr;
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-slate-600">
                        <th className="py-2.5 px-3">Date & Time</th>
                        <th className="py-2.5 px-3">User</th>
                        <th className="py-2.5 px-3">Action</th>
                        <th className="py-2.5 px-3">Module</th>
                        <th className="py-2.5 px-3">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E3]">
                      {(Array.isArray(auditLogs) ? auditLogs : []).slice(0, 7).map((log) => (
                        <tr key={log.id} className="hover:bg-[#FAFAF9]">
                          <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap text-[11px]">{log.timestamp}</td>
                          <td className="py-2.5 px-3 font-semibold text-slate-800 whitespace-nowrap">{log.user_name}</td>
                          <td className="py-2.5 px-3">
                            <StatusBadge status={log.action} size="sm" />
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{log.module}</td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-[#181B1F] max-w-[140px] truncate">
                            {log.entity_id || log.details}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E5E3] flex items-center justify-between text-xs text-slate-500">
                <span>Session Integrity: <strong className="text-emerald-600">Encrypted (TLS 1.3)</strong></span>
                <span>Role-Based Access: <strong className="text-slate-800">Enforced (RBAC)</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Subtab: Users Management */}
      {activeSubTab === 'users' && (
        <UsersManagementView 
          onNavigateToRoles={() => handleSubTabClick('roles')}
          onNavigateToProfile={() => onNavigateTab?.('profile')}
        />
      )}

      {/* 4. Subtab: Roles & Permissions */}
      {activeSubTab === 'roles' && (
        <RolesPermissionsView />
      )}

      {/* 5. Subtab: Full Audit Logs */}
      {activeSubTab === 'audit' && (
        <AuditLogsView onNavigateTab={onNavigateTab} />
      )}

      {/* 6. Subtab: Integrations */}
      {activeSubTab === 'integration' && (
        <IntegrationsView />
      )}

      {/* Modal: Add User (for quick provision from Settings) */}
      <Modal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        title="Add ERP User Account"
        subtitle="Provision employee access with role-based permissions"
      >
        <form onSubmit={handleAddUser} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Amit Patil"
                value={newUser.full_name}
                onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Username *</label>
              <input
                type="text"
                required
                placeholder="e.g. amit.patil"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Email Address *</label>
              <input
                type="email"
                required
                placeholder="amit@marutipolymers.com"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Role *</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              >
                <option>Production Supervisor</option>
                <option>Quality Inspector</option>
                <option>Storekeeper</option>
                <option>Sales</option>
                <option>Purchase</option>
                <option>Accountant</option>
                <option>Owner/Director</option>
                <option>System Administrator</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Phone</label>
              <input
                type="text"
                placeholder="+91 98220 ..."
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Temporary Password</label>
              <input
                type="password"
                placeholder="Leave blank for Maruti@2025"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E5E3] flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddUserOpen(false)}
              className="px-4 py-2 border border-[#E5E5E3] rounded-md text-slate-700 hover:bg-[#FAFAF9] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#181B1F] text-white rounded-md hover:bg-[#2C3138] font-medium transition-colors"
            >
              Create User
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
