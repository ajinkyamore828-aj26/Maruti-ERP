import React, { useEffect, useState } from 'react';
import { 
  Shield, 
  Briefcase, 
  Users, 
  ShoppingBag, 
  Layers, 
  Cpu, 
  ShieldCheck, 
  Receipt, 
  Plus, 
  Check, 
  Lock, 
  CheckCircle2, 
  AlertCircle,
  LayoutDashboard,
  Truck,
  BarChart3,
  Boxes,
  Settings,
  X,
  Search,
  RefreshCw
} from 'lucide-react';
import { Role, RolePermission } from '../../../types/erp';
import { getRoles, getRoleUsers, updateRolePermissions, createRole } from '../../../api/client';

export const RolesPermissionsView: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [activeTab, setActiveTab] = useState<'permissions' | 'users'>('permissions');
  const [assignedUsers, setAssignedUsers] = useState<any[]>([]);

  // Permissions state for the currently selected role
  const [permissionsState, setPermissionsState] = useState<RolePermission[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create Role Modal
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleCategory, setNewRoleCategory] = useState('Operations');
  const [newRoleDescription, setNewRoleDescription] = useState('');
  const [isCreatingRole, setIsCreatingRole] = useState(false);

  // 11 ERP Modules matching blueprint
  const modulesList = [
    { key: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'Inventory', label: 'Inventory', icon: Layers },
    { key: 'Production', label: 'Production', icon: Cpu },
    { key: 'Sales & CRM', label: 'Sales & CRM', icon: Users },
    { key: 'Procurement', label: 'Procurement', icon: ShoppingBag },
    { key: 'Quality Control', label: 'Quality Control', icon: ShieldCheck },
    { key: 'Dispatch', label: 'Dispatch', icon: Truck },
    { key: 'Invoicing & Accounting', label: 'Invoicing & Accounting', icon: Receipt },
    { key: 'Reports & Analytics', label: 'Reports & Analytics', icon: BarChart3 },
    { key: 'Masters', label: 'Masters', icon: Boxes },
    { key: 'Administration', label: 'Administration', icon: Settings },
  ];

  const getRoleIcon = (name: string) => {
    if (name.includes('Admin')) return Shield;
    if (name.includes('Owner')) return Briefcase;
    if (name.includes('Sales')) return Users;
    if (name.includes('Purchase')) return ShoppingBag;
    if (name.includes('Store')) return Layers;
    if (name.includes('Production')) return Cpu;
    if (name.includes('Quality')) return ShieldCheck;
    if (name.includes('Accountant')) return Receipt;
    return Lock;
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const rolesData: any[] = await getRoles();
      setRoles(rolesData);
      if (rolesData.length > 0) {
        const initial = selectedRole 
          ? rolesData.find(r => r.id === selectedRole.id) || rolesData[0]
          : rolesData[0];
        setSelectedRole(initial);
        initializePermissions(initial);
      }
    } catch (err: any) {
      console.error('Failed to load roles:', err);
    } finally {
      setLoading(false);
    }
  };

  const initializePermissions = (role: Role) => {
    const existing = role.permissions || [];
    const populated = modulesList.map((m) => {
      const match = existing.find(p => p.module === m.key);
      return {
        module: m.key,
        canView: match ? (match.canView ? 1 : 0) : 0,
        canCreate: match ? (match.canCreate ? 1 : 0) : 0,
        canEdit: match ? (match.canEdit ? 1 : 0) : 0,
        canDelete: match ? (match.canDelete ? 1 : 0) : 0,
        canExport: match ? (match.canExport ? 1 : 0) : 0,
      };
    });
    setPermissionsState(populated);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    initializePermissions(role);
    if (activeTab === 'users') {
      loadRoleUsers(role.id);
    }
  };

  const loadRoleUsers = async (roleId: string) => {
    try {
      const u = await getRoleUsers(roleId);
      setAssignedUsers(u);
    } catch (e) {
      console.error(e);
    }
  };

  const handleTabChange = (tab: 'permissions' | 'users') => {
    setActiveTab(tab);
    if (tab === 'users' && selectedRole) {
      loadRoleUsers(selectedRole.id);
    }
  };

  const toggleCheckbox = (moduleKey: string, action: 'canView' | 'canCreate' | 'canEdit' | 'canDelete' | 'canExport') => {
    if (selectedRole?.name === 'System Administrator' && moduleKey === 'Administration' && (action === 'canView' || action === 'canEdit')) {
      setAlert({ type: 'error', text: 'System Administrator must retain Administration View & Edit access.' });
      setTimeout(() => setAlert(null), 3500);
      return;
    }

    setPermissionsState(prev => prev.map(p => {
      if (p.module === moduleKey) {
        const curVal = p[action] === 1 || p[action] === true;
        return {
          ...p,
          [action]: curVal ? 0 : 1
        };
      }
      return p;
    }));
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    try {
      setIsSaving(true);
      await updateRolePermissions(selectedRole.id, permissionsState);
      setAlert({ type: 'success', text: `Permissions for ${selectedRole.name} updated successfully.` });
      setTimeout(() => setAlert(null), 3500);
      loadData();
    } catch (err: any) {
      setAlert({ type: 'error', text: err?.message || 'Failed to update permissions.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    try {
      setIsCreatingRole(true);
      await createRole({
        name: newRoleName.trim(),
        category: newRoleCategory.trim(),
        description: newRoleDescription.trim()
      });
      setIsCreateRoleOpen(false);
      setNewRoleName('');
      setNewRoleDescription('');
      setAlert({ type: 'success', text: `Role '${newRoleName}' created successfully.` });
      setTimeout(() => setAlert(null), 3500);
      loadData();
    } catch (err: any) {
      setAlert({ type: 'error', text: err?.message || 'Failed to create role.' });
    } finally {
      setIsCreatingRole(false);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-neutral-900 tracking-tight">Role & Permission</h1>
          <p className="text-xs text-neutral-500 mt-1">
            Manage roles and define what each role can access and do in the system.
          </p>
        </div>

        <button
          onClick={() => setIsCreateRoleOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#181B1F] hover:bg-[#2C3138] rounded-md transition-colors shadow-2xs self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Role</span>
        </button>
      </div>

      {/* Alert Banner */}
      {alert && (
        <div className={`p-3.5 rounded-lg border text-xs flex items-center justify-between shadow-2xs animate-in fade-in duration-200 ${
          alert.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
            : 'bg-rose-50 border-rose-200 text-rose-900'
        }`}>
          <div className="flex items-center gap-2">
            {alert.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-medium">{alert.text}</span>
          </div>
          <button 
            onClick={() => setAlert(null)}
            className="text-neutral-400 hover:text-neutral-600 p-1 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* 2. Main Two-Column Split Layout matching Screen 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Roles List (col-span-4) */}
        <div className="lg:col-span-4 space-y-2">
          {loading ? (
            <div className="bg-white p-6 rounded-lg border border-[#E5E5E3] text-center text-neutral-400 text-xs flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-neutral-700" />
              <span>Loading roles...</span>
            </div>
          ) : (
            roles.map((role) => {
              const Icon = getRoleIcon(role.name);
              const isSelected = selectedRole?.id === role.id;

              return (
                <div
                  key={role.id}
                  onClick={() => handleSelectRole(role)}
                  className={`p-3.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-neutral-100 border-[#181B1F] shadow-2xs'
                      : 'bg-white border-[#E5E5E3] hover:border-neutral-300 hover:bg-[#FAFAF9]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
                      isSelected 
                        ? 'bg-[#181B1F] text-white' 
                        : 'bg-[#FAFAF9] text-neutral-600 border border-[#E5E5E3]'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`text-xs font-bold truncate ${
                        isSelected ? 'text-[#181B1F]' : 'text-neutral-900'
                      }`}>
                        {role.name}
                      </h3>
                      <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                        {role.category}
                      </p>
                    </div>
                  </div>

                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                    isSelected 
                      ? 'bg-neutral-200 text-neutral-900' 
                      : 'bg-[#FAFAF9] text-neutral-600 border border-[#E5E5E3]'
                  }`}>
                    {role.userCount || 1} {role.userCount === 1 ? 'user' : 'users'}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Permission Matrix (col-span-8) */}
        <div className="lg:col-span-8 bg-white rounded-lg border border-[#E5E5E3] shadow-2xs p-3.5 sm:p-6 flex flex-col justify-between">
          <div>
            {/* Selected Role Header */}
            {selectedRole && (
              <div className="pb-4 border-b border-neutral-100">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-bold text-neutral-900">{selectedRole.name}</h2>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {selectedRole.category === 'Full Access' ? 'Full Access' : selectedRole.category}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  {selectedRole.description || 'Define granular module permissions for this operational role.'}
                </p>

                {/* Subtabs: Permissions vs Users */}
                <div className="flex items-center gap-6 mt-4 border-b border-neutral-200">
                  <button
                    onClick={() => handleTabChange('permissions')}
                    className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                      activeTab === 'permissions'
                        ? 'border-[#181B1F] text-[#181B1F]'
                        : 'border-transparent text-neutral-500 hover:text-neutral-800'
                    }`}
                  >
                    Permissions
                  </button>
                  <button
                    onClick={() => handleTabChange('users')}
                    className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                      activeTab === 'users'
                        ? 'border-[#181B1F] text-[#181B1F]'
                        : 'border-transparent text-neutral-500 hover:text-neutral-800'
                    }`}
                  >
                    Users ({selectedRole.userCount || 1})
                  </button>
                </div>
              </div>
            )}

            {/* Content: Permissions Matrix */}
            {activeTab === 'permissions' ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-500 select-none">
                      <th className="py-3 px-3">Module</th>
                      <th className="py-3 px-3 text-center">View</th>
                      <th className="py-3 px-3 text-center">Create</th>
                      <th className="py-3 px-3 text-center">Edit</th>
                      <th className="py-3 px-3 text-center">Delete</th>
                      <th className="py-3 px-3 text-center">Export</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E3]">
                    {modulesList.map((m) => {
                      const Icon = m.icon;
                      const perm = permissionsState.find(p => p.module === m.key) || {
                        canView: 0,
                        canCreate: 0,
                        canEdit: 0,
                        canDelete: 0,
                        canExport: 0
                      };

                      return (
                        <tr key={m.key} className="hover:bg-[#FAFAF9] transition-colors">
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2.5 font-medium text-neutral-800">
                              <Icon className="w-4 h-4 text-neutral-500" />
                              <span>{m.label}</span>
                            </div>
                          </td>

                          {/* View Checkbox */}
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleCheckbox(m.key, 'canView')}
                              className={`w-4 h-4 rounded flex items-center justify-center transition-colors mx-auto cursor-pointer ${
                                perm.canView
                                  ? 'bg-[#181B1F] text-white shadow-2xs'
                                  : 'border border-[#E5E5E3] hover:border-neutral-400 bg-white'
                              }`}
                            >
                              {perm.canView ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                            </button>
                          </td>

                          {/* Create Checkbox */}
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleCheckbox(m.key, 'canCreate')}
                              className={`w-4 h-4 rounded flex items-center justify-center transition-colors mx-auto cursor-pointer ${
                                perm.canCreate
                                  ? 'bg-[#181B1F] text-white shadow-2xs'
                                  : 'border border-[#E5E5E3] hover:border-neutral-400 bg-white'
                              }`}
                            >
                              {perm.canCreate ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                            </button>
                          </td>

                          {/* Edit Checkbox */}
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleCheckbox(m.key, 'canEdit')}
                              className={`w-4 h-4 rounded flex items-center justify-center transition-colors mx-auto cursor-pointer ${
                                perm.canEdit
                                  ? 'bg-[#181B1F] text-white shadow-2xs'
                                  : 'border border-[#E5E5E3] hover:border-neutral-400 bg-white'
                              }`}
                            >
                              {perm.canEdit ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                            </button>
                          </td>

                          {/* Delete Checkbox */}
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleCheckbox(m.key, 'canDelete')}
                              className={`w-4 h-4 rounded flex items-center justify-center transition-colors mx-auto cursor-pointer ${
                                perm.canDelete
                                  ? 'bg-[#181B1F] text-white shadow-2xs'
                                  : 'border border-[#E5E5E3] hover:border-neutral-400 bg-white'
                              }`}
                            >
                              {perm.canDelete ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                            </button>
                          </td>

                          {/* Export Checkbox */}
                          <td className="py-3 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleCheckbox(m.key, 'canExport')}
                              className={`w-4 h-4 rounded flex items-center justify-center transition-colors mx-auto cursor-pointer ${
                                perm.canExport
                                  ? 'bg-[#181B1F] text-white shadow-2xs'
                                  : 'border border-[#E5E5E3] hover:border-neutral-400 bg-white'
                              }`}
                            >
                              {perm.canExport ? <Check className="w-3 h-3 stroke-[3]" /> : null}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Users assigned to this role */
              <div className="mt-4 divide-y divide-[#E5E5E3]">
                {assignedUsers.length === 0 ? (
                  <p className="text-neutral-400 text-xs py-8 text-center">
                    No active users currently assigned to this role.
                  </p>
                ) : (
                  assignedUsers.map((u) => (
                    <div key={u.id} className="py-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-[11px]"
                          style={{ backgroundColor: u.avatarColor || '#181B1F' }}
                        >
                          {u.fullName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-neutral-900">{u.fullName}</p>
                          <p className="text-neutral-500 font-mono text-[11px]">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-neutral-500">{u.department}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Active
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Save Changes Action Footer */}
          {activeTab === 'permissions' && (
            <div className="pt-6 mt-4 border-t border-neutral-100 flex items-center justify-between">
              <span className="text-[11px] text-neutral-500">
                Changes apply immediately to all users with the <strong>{selectedRole?.name}</strong> role.
              </span>
              <button
                onClick={handleSavePermissions}
                disabled={isSaving}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#181B1F] hover:bg-[#2C3138] rounded-md transition-colors shadow-2xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSaving && <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                <span>Save Permission Changes</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Create Role Modal */}
      {isCreateRoleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full border border-[#E5E5E3] p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <h3 className="text-sm font-bold text-neutral-900">Create New Role</h3>
              <button onClick={() => setIsCreateRoleOpen(false)} className="text-neutral-400 hover:text-neutral-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Role Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="e.g. Dispatch Manager"
                  required
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Category / Scope <span className="text-rose-500">*</span>
                </label>
                <select
                  value={newRoleCategory}
                  onChange={(e) => setNewRoleCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E3] rounded-md text-neutral-800 focus:outline-none focus:ring-1 focus:ring-[#181B1F] cursor-pointer"
                >
                  <option value="Operations">Operations</option>
                  <option value="Sales & CRM">Sales & CRM</option>
                  <option value="Procurement">Procurement</option>
                  <option value="Production">Production</option>
                  <option value="Quality">Quality</option>
                  <option value="Inventory & Dispatch">Inventory & Dispatch</option>
                  <option value="Invoicing & Accounting">Invoicing & Accounting</option>
                  <option value="Auditor">Auditor (Read-Only)</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">
                  Role Description
                </label>
                <textarea
                  value={newRoleDescription}
                  onChange={(e) => setNewRoleDescription(e.target.value)}
                  placeholder="Briefly describe operational responsibilities..."
                  rows={2}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsCreateRoleOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-[#E5E5E3] rounded-md hover:bg-[#FAFAF9] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingRole}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#181B1F] hover:bg-[#2C3138] rounded-md transition-colors shadow-2xs flex items-center gap-2 cursor-pointer"
                >
                  {isCreatingRole && <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  <span>Create Role</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
