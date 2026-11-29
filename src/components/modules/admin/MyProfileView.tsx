import React, { useEffect, useState } from 'react';
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  Edit3, 
  KeyRound, 
  ShieldCheck, 
  Clock, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  AlertCircle,
  Activity,
  Sliders,
  Check,
  Building,
  Calendar,
  Lock
} from 'lucide-react';
import { User } from '../../../types/erp';
import { getActiveUser, updateProfile, changePassword, getAuditLogs } from '../../../api/client';

export const MyProfileView: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'personal' | 'password' | 'preferences' | 'activity'>('personal');
  const [loading, setLoading] = useState(true);

  // Edit Personal Information state
  const [isEditing, setIsEditing] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Activity logs
  const [activityLogs, setActivityLogs] = useState<any[]>([]);

  // Preferences
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [qualityAlerts, setQualityAlerts] = useState(true);
  const [productionNotifications, setProductionNotifications] = useState(true);

  // Alerts
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const res = await getActiveUser();
      if (res && res.user) {
        setUser(res.user);
        setEditFullName(res.user.fullName || '');
        setEditEmail(res.user.email || '');
        setEditPhone(res.user.phone || '');
      }
      const logsRes = await getAuditLogs();
      const rawLogs = (logsRes && (logsRes as any).logs) ? (logsRes as any).logs : (Array.isArray(logsRes) ? logsRes : []);
      setActivityLogs(rawLogs.filter((l: any) => l.user_name === (res?.user?.fullName || 'Krishnat Patil')));
    } catch (err: any) {
      console.error('Failed to load user profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, []);

  const showAlert = (type: 'success' | 'error', text: string) => {
    setAlert({ type, text });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFullName.trim() || !editEmail.trim()) {
      showAlert('error', 'Full name and email address are required.');
      return;
    }

    try {
      setSavingProfile(true);
      const res = await updateProfile({
        fullName: editFullName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim()
      });
      setUser(res.user);
      setIsEditing(false);
      showAlert('success', 'Profile information updated successfully.');
    } catch (err: any) {
      showAlert('error', err?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showAlert('error', 'Please fill in all password fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showAlert('error', 'New password and confirm password do not match.');
      return;
    }
    if (newPassword.length < 6) {
      showAlert('error', 'Password must be at least 6 characters long.');
      return;
    }

    try {
      setSavingPassword(true);
      await changePassword({
        currentPassword,
        newPassword,
        confirmPassword
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showAlert('success', 'Password updated successfully.');
    } catch (err: any) {
      showAlert('error', err?.message || 'Failed to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'AM';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-6xl mx-auto bg-[#F8F8F7] min-h-full">
      {/* 1. Page Header */}
      <div>
        <h1 className="text-xl font-bold text-neutral-900 tracking-tight">My Profile</h1>
        <p className="text-xs text-neutral-500 mt-1">
          View and manage your account details, preferences and security settings.
        </p>
      </div>

      {/* Alert Banner */}
      {alert && (
        <div className={`p-3.5 rounded-lg border text-xs flex items-center justify-between shadow-sm animate-in fade-in duration-200 ${
          alert.type === 'success' 
            ? 'bg-[#EDF5ED] border-[#D0E2CE] text-[#2D5A27]' 
            : 'bg-[#FDF0ED] border-[#F4CCC4] text-[#9E3624]'
        }`}>
          <div className="flex items-center gap-2">
            {alert.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#2D5A27] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#9E3624] shrink-0" />
            )}
            <span className="font-medium">{alert.text}</span>
          </div>
          <button 
            onClick={() => setAlert(null)}
            className="text-neutral-400 hover:text-neutral-600 p-1"
          >
            &times;
          </button>
        </div>
      )}

      {/* 2. Top Profile Summary Card matching blueprint */}
      <div className="bg-white rounded-xl border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] p-6 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          {/* Avatar Initials */}
          <div 
            className="w-16 h-16 rounded-full text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0 bg-[#181B1F]"
          >
            {getInitials(user?.fullName)}
          </div>

          <div>
            <h2 className="text-lg font-bold text-neutral-900">
              {user?.fullName || 'Krishnat Patil'}
            </h2>
            <p className="text-xs font-semibold text-neutral-700 mt-0.5">
              {user?.role || 'System Administrator'}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-neutral-500">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-neutral-400" />
                <span>{user?.email || 'krishnat@marutipolymers.in'}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-neutral-400" />
                <span>{user?.phone || '+91 98765 43210'}</span>
              </span>
            </div>
          </div>
        </div>

        <div>
          <button
            onClick={() => {
              setIsEditing(!isEditing);
              setActiveTab('personal');
            }}
            className="px-4 py-2 text-xs font-semibold text-neutral-800 bg-white border border-[#E5E5E3] rounded-md hover:bg-[#FAFAF9] transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-neutral-500" />
            <span>{isEditing ? 'Cancel Editing' : 'Edit Profile'}</span>
          </button>
        </div>
      </div>

      {/* 3. Tabbed Content Card matching blueprint */}
      <div className="bg-white rounded-xl border border-[#E5E5E3] shadow-[0_1px_2px_rgba(0,0,0,0.02)] overflow-hidden">
        {/* Navigation Tabs */}
        <div className="border-b border-[#E5E5E3] px-6 pt-2 flex items-center gap-8">
          {[
            { id: 'personal', label: 'Personal Information' },
            { id: 'password', label: 'Change Password' },
            { id: 'preferences', label: 'Preferences' },
            { id: 'activity', label: 'Activity Log' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#181B1F] text-[#181B1F]'
                  : 'border-transparent text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Personal Information */}
        {activeTab === 'personal' && (
          <div className="p-6">
            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="space-y-5 text-xs max-w-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-neutral-700 font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      value={editFullName}
                      onChange={(e) => setEditFullName(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-semibold mb-1">Email Address</label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-700 font-semibold mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-semibold mb-1">Username (Immutable)</label>
                    <input
                      type="text"
                      value={user?.username || ''}
                      disabled
                      className="w-full px-3 py-2 bg-[#FAFAF9] text-neutral-500 border border-[#E5E5E3] rounded-md cursor-not-allowed font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-4 py-2 bg-[#181B1F] hover:bg-[#2C3138] text-white rounded-md font-semibold text-xs transition-colors flex items-center gap-2"
                  >
                    {savingProfile && <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                    <span>Save Changes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-[#E5E5E3] hover:bg-[#FAFAF9] rounded-md font-semibold text-xs transition-colors text-neutral-700"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              /* Read-Only Grid matching reference image */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12 text-xs">
                {/* Full Name */}
                <div>
                  <span className="text-neutral-500 font-medium block mb-1">Full Name</span>
                  <div className="bg-[#FAFAF9] border border-[#E5E5E3] rounded-md px-3.5 py-2.5 font-semibold text-neutral-900">
                    {user?.fullName || 'Krishnat Patil'}
                  </div>
                </div>

                {/* Username */}
                <div>
                  <span className="text-neutral-500 font-medium block mb-1">Username</span>
                  <div className="bg-[#FAFAF9] border border-[#E5E5E3] rounded-md px-3.5 py-2.5 font-mono text-neutral-800">
                    {user?.username || 'krishnat.patil'}
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <span className="text-neutral-500 font-medium block mb-1">Email Address</span>
                  <div className="bg-[#FAFAF9] border border-[#E5E5E3] rounded-md px-3.5 py-2.5 text-neutral-800">
                    {user?.email || 'krishnat@marutipolymers.in'}
                  </div>
                </div>

                {/* Role */}
                <div>
                  <span className="text-neutral-500 font-medium block mb-1">Role</span>
                  <div className="bg-[#FAFAF9] border border-[#E5E5E3] rounded-md px-3.5 py-2.5 font-semibold text-neutral-900">
                    {user?.role || 'System Administrator'}
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <span className="text-neutral-500 font-medium block mb-1">Phone Number</span>
                  <div className="bg-[#FAFAF9] border border-[#E5E5E3] rounded-md px-3.5 py-2.5 text-neutral-800">
                    {user?.phone || '+91 98765 43210'}
                  </div>
                </div>

                {/* Status */}
                <div>
                  <span className="text-neutral-500 font-medium block mb-1">Status</span>
                  <div className="bg-[#FAFAF9] border border-[#E5E5E3] rounded-md px-3.5 py-2.5 flex items-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EDF5ED] text-[#2D5A27] border border-[#D0E2CE]">
                      Active
                    </span>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <span className="text-neutral-500 font-medium block mb-1">Department</span>
                  <div className="bg-[#FAFAF9] border border-[#E5E5E3] rounded-md px-3.5 py-2.5 text-neutral-800">
                    {user?.department || 'IT'}
                  </div>
                </div>

                {/* Last Login */}
                <div>
                  <span className="text-neutral-500 font-medium block mb-1">Last Login</span>
                  <div className="bg-[#FAFAF9] border border-[#E5E5E3] rounded-md px-3.5 py-2.5 text-neutral-600">
                    {user?.lastLogin || '15 Oct 2025, 10:24 AM'}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Change Password */}
        {activeTab === 'password' && (
          <div className="p-6 max-w-lg">
            <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-700 font-semibold mb-1">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-3 py-2 pr-9 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3 py-2 pr-9 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full px-3 py-2 pr-9 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] bg-white text-neutral-900"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="px-5 py-2.5 bg-[#181B1F] hover:bg-[#2C3138] text-white rounded-md font-semibold text-xs transition-colors shadow-sm flex items-center gap-2"
                >
                  {savingPassword && <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  <Lock className="w-3.5 h-3.5" />
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 3: Preferences */}
        {activeTab === 'preferences' && (
          <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 text-xs max-w-xl">
            <div>
              <h3 className="font-bold text-neutral-900 text-sm mb-3">Notification Preferences</h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 bg-[#FAFAF9] rounded-lg border border-[#E5E5E3] cursor-pointer">
                  <div>
                    <p className="font-semibold text-neutral-800">Email Notifications</p>
                    <p className="text-[11px] text-neutral-500">Receive email alerts on low stock reorders & quality holds</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                    className="w-4 h-4 accent-[#181B1F] rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-[#FAFAF9] rounded-lg border border-[#E5E5E3] cursor-pointer">
                  <div>
                    <p className="font-semibold text-neutral-800">Quality Inspection Alerts</p>
                    <p className="text-[11px] text-neutral-500">Immediate in-app badge alerts when batch quarantined</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={qualityAlerts}
                    onChange={(e) => setQualityAlerts(e.target.checked)}
                    className="w-4 h-4 accent-[#181B1F] rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3 bg-[#FAFAF9] rounded-lg border border-[#E5E5E3] cursor-pointer">
                  <div>
                    <p className="font-semibold text-neutral-800">Production Shift Handover</p>
                    <p className="text-[11px] text-neutral-500">Summary reports generated at shift change (08:00 & 17:00)</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={productionNotifications}
                    onChange={(e) => setProductionNotifications(e.target.checked)}
                    className="w-4 h-4 accent-[#181B1F] rounded"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E5E3]">
              <h3 className="font-bold text-neutral-900 text-sm mb-3">Locale & Working Hours</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-neutral-500 block mb-1">Timezone</span>
                  <div className="p-2.5 bg-[#FAFAF9] border border-[#E5E5E3] rounded-md font-medium text-neutral-700">
                    Asia/Kolkata (IST, UTC+05:30)
                  </div>
                </div>
                <div>
                  <span className="text-neutral-500 block mb-1">Active Factory Shift</span>
                  <div className="p-2.5 bg-[#FAFAF9] border border-[#E5E5E3] rounded-md font-medium text-neutral-700">
                    General Shift (08:00 – 17:00)
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Activity Log */}
        {activeTab === 'activity' && (
          <div className="p-6">
            <h3 className="font-bold text-neutral-900 text-sm mb-3">Recent Security & Session Events</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600 bg-[#FAFAF9]">
                    <th className="py-2.5 px-3">Date & Time</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">Module</th>
                    <th className="py-2.5 px-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E3]">
                  {activityLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-neutral-400">
                        No activity records found for this account.
                      </td>
                    </tr>
                  ) : (
                    activityLogs.slice(0, 10).map((log) => (
                      <tr key={log.id} className="hover:bg-[#FAFAF9]">
                        <td className="py-2.5 px-3 font-mono text-[11px] text-neutral-600">{log.timestamp}</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F4F4F3] text-neutral-800 border border-[#E5E5E3]">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-neutral-800 font-medium">{log.module}</td>
                        <td className="py-2.5 px-3 text-neutral-600">{log.details}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
