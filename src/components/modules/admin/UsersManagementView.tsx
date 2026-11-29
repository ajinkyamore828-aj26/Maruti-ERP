import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Edit2, 
  CheckCircle, 
  XCircle, 
  KeyRound, 
  Trash2, 
  RefreshCw, 
  ChevronLeft, 
  ChevronRight,
  ArrowUpDown,
  ShieldAlert,
  UserCheck,
  Check
} from 'lucide-react';
import { User } from '../../../types/erp';
import { getUsers, updateUser, deleteUser, resetUserPassword, getRoles } from '../../../api/client';
import { UserModal } from './UserModal';

interface UsersManagementViewProps {
  onNavigateToRoles?: () => void;
  onNavigateToProfile?: (user: User) => void;
}

export const UsersManagementView: React.FC<UsersManagementViewProps> = ({
  onNavigateToRoles,
  onNavigateToProfile
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Sorting
  const [sortField, setSortField] = useState<'fullName' | 'status' | 'lastLogin'>('fullName');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modals & Action Menu
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [actionMenuOpenId, setActionMenuOpenId] = useState<string | null>(null);

  // Notification / Alert
  const [alertMessage, setAlertMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    actionLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [uRes, rRes] = await Promise.all([
        getUsers({ search, role: roleFilter, status: statusFilter }),
        getRoles()
      ]);
      setUsers(uRes);
      setRoles(rRes);
    } catch (err: any) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, roleFilter, statusFilter]);

  // Close action menus when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActionMenuOpenId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleResetFilters = () => {
    setSearch('');
    setRoleFilter('All Roles');
    setStatusFilter('All Status');
  };

  const handleSort = (field: 'fullName' | 'status' | 'lastLogin') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedUsers = [...users].sort((a, b) => {
    let aVal = sortField === 'status' 
      ? (a.isActive ? 'Active' : 'Inactive') 
      : ((a as any)[sortField] || '');
    let bVal = sortField === 'status' 
      ? (b.isActive ? 'Active' : 'Inactive') 
      : ((b as any)[sortField] || '');

    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const showAlert = (type: 'success' | 'error', text: string) => {
    setAlertMessage({ type, text });
    setTimeout(() => setAlertMessage(null), 4000);
  };

  // User Actions
  const handleToggleStatus = async (user: User) => {
    const newStatus = user.isActive === 1 || user.isActive === true ? 0 : 1;
    const actionWord = newStatus === 1 ? 'activate' : 'deactivate';

    setConfirmDialog({
      isOpen: true,
      title: `${newStatus === 1 ? 'Activate' : 'Deactivate'} User Account`,
      description: `Are you sure you want to ${actionWord} the account for ${user.fullName}? ${
        newStatus === 0 ? 'This will prevent them from signing into the ERP.' : 'They will regain access immediately.'
      }`,
      actionLabel: newStatus === 1 ? 'Activate Account' : 'Deactivate Account',
      onConfirm: async () => {
        try {
          await updateUser(user.id, { is_active: newStatus });
          showAlert('success', `User ${user.fullName} has been ${actionWord}d.`);
          loadData();
        } catch (err: any) {
          showAlert('error', err?.message || 'Failed to update user status.');
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleResetPassword = async (user: User) => {
    setConfirmDialog({
      isOpen: true,
      title: `Reset Password: ${user.fullName}`,
      description: `Reset password for ${user.email} to default temporary password 'Maruti@2025'?`,
      actionLabel: 'Reset Password',
      onConfirm: async () => {
        try {
          const res = await resetUserPassword(user.id);
          showAlert('success', res.message || `Password reset for ${user.fullName}.`);
        } catch (err: any) {
          showAlert('error', err?.message || 'Failed to reset password.');
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  const handleDeleteUser = (user: User) => {
    setConfirmDialog({
      isOpen: true,
      title: `Delete User: ${user.fullName}`,
      description: `Are you sure you want to permanently delete ${user.fullName} (${user.email})? This action cannot be undone.`,
      actionLabel: 'Delete User Permanently',
      onConfirm: async () => {
        try {
          await deleteUser(user.id);
          showAlert('success', `User ${user.fullName} deleted successfully.`);
          loadData();
        } catch (err: any) {
          showAlert('error', err?.message || 'Failed to delete user.');
        } finally {
          setConfirmDialog(null);
        }
      }
    });
  };

  // Helper for avatar initials
  const getInitials = (name: string) => {
    if (!name) return 'MP';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-[#F8F8F7] min-h-full">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-neutral-900 tracking-tight">Users Management</h1>
          <p className="text-xs text-neutral-500 mt-1">
            Manage system users and their access permissions.
          </p>
        </div>

        <button
          onClick={() => {
            setUserToEdit(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#181B1F] hover:bg-[#2C3138] rounded-md transition-colors shadow-2xs self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add User</span>
        </button>
      </div>

      {/* Alert Banner */}
      {alertMessage && (
        <div className={`p-3.5 rounded-lg border text-xs flex items-center justify-between shadow-2xs animate-in fade-in duration-200 ${
          alertMessage.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
            : 'bg-rose-50 border-rose-200 text-rose-900'
        }`}>
          <div className="flex items-center gap-2">
            {alertMessage.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-medium">{alertMessage.text}</span>
          </div>
          <button 
            onClick={() => setAlertMessage(null)}
            className="text-neutral-400 hover:text-neutral-600 p-1 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* 2. Filter Bar matching UI reference */}
      <div className="bg-white p-3.5 rounded-lg border border-[#E5E5E3] shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, email or username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAFAF9] border border-[#E5E5E3] rounded-md text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] focus:border-[#181B1F] focus:bg-white"
            />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs bg-white border border-[#E5E5E3] rounded-md px-3 py-1.5 text-neutral-700 hover:border-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] cursor-pointer"
          >
            <option value="All Roles">All Roles</option>
            {roles.map((r) => (
              <option key={r.id || r.name} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-white border border-[#E5E5E3] rounded-md px-3 py-1.5 text-neutral-700 hover:border-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#181B1F] cursor-pointer"
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Reset Button */}
        <button
          onClick={handleResetFilters}
          className="px-3 py-1.5 text-xs font-semibold text-neutral-700 bg-white border border-[#E5E5E3] rounded-md hover:bg-[#FAFAF9] transition-colors shadow-2xs cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* 3. Users Table */}
      <div className="bg-white rounded-lg border border-[#E5E5E3] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto min-h-[350px]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E3] bg-[#FAFAF9] text-[11px] font-semibold text-neutral-600 select-none">
                <th 
                  onClick={() => handleSort('fullName')}
                  className="py-3.5 px-4 cursor-pointer hover:text-neutral-900 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Name</span>
                    <ArrowUpDown className="w-3 h-3 text-neutral-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Department</th>
                <th 
                  onClick={() => handleSort('status')}
                  className="py-3.5 px-4 cursor-pointer hover:text-neutral-900 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3 text-neutral-400" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('lastLogin')}
                  className="py-3.5 px-4 cursor-pointer hover:text-neutral-900 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Last Login</span>
                    <ArrowUpDown className="w-3 h-3 text-neutral-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E3]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-neutral-700" />
                      <span>Loading verified employee accounts...</span>
                    </div>
                  </td>
                </tr>
              ) : sortedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-500">
                    <UserCheck className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                    <p className="font-semibold text-neutral-700">No users found</p>
                    <p className="text-neutral-400 text-[11px] mt-0.5">Try adjusting your search criteria or reset filters.</p>
                  </td>
                </tr>
              ) : (
                sortedUsers.map((user) => {
                  const isActive = user.isActive === 1 || user.isActive === true;
                  const initials = getInitials(user.fullName);
                  const isMenuOpen = actionMenuOpenId === user.id;

                  return (
                    <tr 
                      key={user.id} 
                      className="hover:bg-[#FAFAF9] transition-colors group"
                    >
                      {/* Name with circular Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-[11px] shadow-2xs shrink-0"
                            style={{ backgroundColor: user.avatarColor || '#181B1F' }}
                          >
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-neutral-900 block truncate">
                              {user.fullName}
                            </span>
                            <span className="text-[10px] text-neutral-400 font-mono block">
                              @{user.username}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3.5 px-4 text-neutral-600 font-mono text-[11px]">
                        {user.email}
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4 font-medium text-neutral-800">
                        {user.role}
                      </td>

                      {/* Department */}
                      <td className="py-3.5 px-4 text-neutral-700">
                        {user.department || 'Operations'}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {isActive ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 text-neutral-600 border border-neutral-300">
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Last Login */}
                      <td className="py-3.5 px-4 text-neutral-600 text-[11px]">
                        {user.lastLogin || '15 Oct 2025, 10:24 AM'}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActionMenuOpenId(isMenuOpen ? null : user.id);
                          }}
                          className="p-1.5 rounded text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
                          title="Actions menu"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Action Menu Dropdown */}
                        {isMenuOpen && (
                          <div 
                            className="absolute right-4 mt-1 w-44 bg-white rounded-lg shadow-xl border border-[#E5E5E3] py-1.5 z-30 text-left animate-in fade-in zoom-in-95 duration-100"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={() => {
                                setUserToEdit(user);
                                setIsModalOpen(true);
                                setActionMenuOpenId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-neutral-700 hover:bg-[#FAFAF9] flex items-center gap-2 transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-neutral-500" />
                              <span>Edit User</span>
                            </button>

                            <button
                              onClick={() => {
                                handleToggleStatus(user);
                                setActionMenuOpenId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-neutral-700 hover:bg-[#FAFAF9] flex items-center gap-2 transition-colors cursor-pointer"
                            >
                              {isActive ? (
                                <>
                                  <XCircle className="w-3.5 h-3.5 text-amber-600" />
                                  <span>Deactivate Account</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Activate Account</span>
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => {
                                handleResetPassword(user);
                                setActionMenuOpenId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-neutral-700 hover:bg-[#FAFAF9] flex items-center gap-2 transition-colors cursor-pointer"
                            >
                              <KeyRound className="w-3.5 h-3.5 text-neutral-500" />
                              <span>Reset Password</span>
                            </button>

                            <div className="my-1 border-t border-neutral-100"></div>

                            <button
                              onClick={() => {
                                handleDeleteUser(user);
                                setActionMenuOpenId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-rose-700 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>Delete User</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 4. Table Pagination Footer */}
        <div className="px-4 py-3 border-t border-[#E5E5E3] bg-white flex items-center justify-between text-xs text-neutral-500">
          <span>
            Showing 1-{sortedUsers.length} of {sortedUsers.length} users
          </span>

          <div className="flex items-center gap-1.5">
            <button
              disabled
              className="p-1 rounded border border-[#E5E5E3] text-neutral-400 hover:bg-[#FAFAF9] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="w-7 h-7 rounded bg-[#181B1F] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              1
            </span>
            <button
              disabled
              className="p-1 rounded border border-[#E5E5E3] text-neutral-400 hover:bg-[#FAFAF9] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(msg) => {
          showAlert('success', msg || 'User saved successfully.');
          loadData();
        }}
        userToEdit={userToEdit}
        availableRoles={roles}
      />

      {/* Confirmation Dialog */}
      {confirmDialog && confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full border border-[#E5E5E3] p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900">{confirmDialog.title}</h3>
                <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                  {confirmDialog.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-[#E5E5E3] rounded-md hover:bg-[#FAFAF9] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#181B1F] hover:bg-[#2C3138] rounded-md transition-colors shadow-2xs cursor-pointer"
              >
                {confirmDialog.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
