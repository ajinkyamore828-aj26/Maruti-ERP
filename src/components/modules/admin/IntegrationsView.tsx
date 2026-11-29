import React, { useEffect, useState } from 'react';
import { 
  Mail, 
  MessageSquare, 
  CreditCard, 
  MapPin, 
  HardDrive, 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  RefreshCw, 
  Settings, 
  Send, 
  ArrowLeft, 
  ShieldCheck, 
  Check, 
  Lock, 
  Eye, 
  EyeOff, 
  ExternalLink,
  Sliders,
  Bell,
  HelpCircle,
  X
} from 'lucide-react';
import { 
  getIntegrations, 
  updateIntegration, 
  toggleIntegration, 
  testIntegration, 
  sendTestEmail, 
  getNotificationPreferences, 
  updateNotificationPreference 
} from '../../../api/client';
import { IntegrationProvider, IntegrationCategory, NotificationPreference } from '../../../types/erp';

export const IntegrationsView: React.FC = () => {
  const [integrations, setIntegrations] = useState<IntegrationProvider[]>([]);
  const [activeCategory, setActiveCategory] = useState<IntegrationCategory | 'All'>('Email');
  const [configuredProviderId, setConfiguredProviderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Email Notification Preferences
  const [emailNotifications, setEmailNotifications] = useState<NotificationPreference[]>([]);
  const [smsNotifications, setSmsNotifications] = useState<NotificationPreference[]>([]);

  // Subtab for configuration screens (Configuration vs Notification Preferences)
  const [configSubTab, setConfigSubTab] = useState<'config' | 'notifications'>('config');

  // Form edit state for currently configuring provider
  const [editFormData, setEditFormData] = useState<Record<string, any>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [statusAlert, setStatusAlert] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Other Integrations Modal
  const [modalIntegration, setModalIntegration] = useState<IntegrationProvider | null>(null);

  const categories: (IntegrationCategory | 'All')[] = [
    'Email',
    'SMS',
    'Payment Gateway',
    'Maps & Location',
    'Cloud Storage',
    'Other Integrations'
  ];

  const loadData = async () => {
    try {
      setLoading(true);
      const [itemsRes, emailNotifsRes, smsNotifsRes] = await Promise.all([
        getIntegrations(),
        getNotificationPreferences('Email'),
        getNotificationPreferences('SMS')
      ]);

      setIntegrations(itemsRes);
      setEmailNotifications(emailNotifsRes);
      setSmsNotifications(smsNotifsRes);
    } catch (err) {
      console.error('Failed to load integrations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenConfig = (item: IntegrationProvider) => {
    setConfiguredProviderId(item.id);
    setEditFormData({ ...item.config, provider: item.provider });
    setConfigSubTab('config');
    setStatusAlert(null);
  };

  const handleBackToOverview = () => {
    setConfiguredProviderId(null);
    setStatusAlert(null);
    loadData();
  };

  const handleToggle = async (item: IntegrationProvider, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await toggleIntegration(item.id);
      setIntegrations(prev => prev.map(p => p.id === item.id ? { ...p, is_enabled: res.is_enabled, status: res.status } : p));
      setStatusAlert({ type: 'success', text: res.message });
    } catch (err: any) {
      setStatusAlert({ type: 'error', text: err.message });
    }
  };

  const handleTestConnection = async (item: IntegrationProvider, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      setIsTesting(true);
      const res = await testIntegration(item.id);
      setStatusAlert({
        type: res.success ? 'success' : 'error',
        text: res.message
      });
      // update state
      setIntegrations(prev => prev.map(p => p.id === item.id ? { 
        ...p, 
        status: res.status, 
        last_tested: res.last_tested, 
        test_result_message: res.message 
      } : p));
    } catch (err: any) {
      setStatusAlert({ type: 'error', text: err.message });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configuredProviderId) return;

    try {
      setIsSaving(true);
      const res = await updateIntegration(configuredProviderId, { config: editFormData });
      setStatusAlert({ type: 'success', text: res.message });
      // refresh integration state
      loadData();
    } catch (err: any) {
      setStatusAlert({ type: 'error', text: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    try {
      setIsSendingTestEmail(true);
      const res = await sendTestEmail();
      setStatusAlert({ type: 'success', text: res.message });
    } catch (err: any) {
      setStatusAlert({ type: 'error', text: err.message });
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  const handleNotificationToggle = async (notif: NotificationPreference) => {
    try {
      const newEnabled = !notif.is_enabled;
      await updateNotificationPreference(notif.id, newEnabled);
      if (notif.channel === 'Email') {
        setEmailNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_enabled: newEnabled } : n));
      } else {
        setSmsNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_enabled: newEnabled } : n));
      }
    } catch (err: any) {
      alert(`Error updating notification preference: ${err.message}`);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Connected':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            Connected
          </span>
        );
      case 'Configured':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 text-neutral-800 border border-neutral-300">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
            Configured
          </span>
        );
      case 'Disabled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-600 border border-neutral-200">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
            Disabled
          </span>
        );
      case 'Connection Failed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
            Connection Failed
          </span>
        );
      case 'Not Configured':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-500 border border-neutral-200">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
            Not Configured
          </span>
        );
    }
  };

  const getProviderIcon = (id: string, category: string) => {
    switch (category) {
      case 'Email':
        return <Mail className="w-5 h-5 text-neutral-700" />;
      case 'SMS':
        return <MessageSquare className="w-5 h-5 text-neutral-700" />;
      case 'Payment Gateway':
        return <CreditCard className="w-5 h-5 text-neutral-700" />;
      case 'Maps & Location':
        return <MapPin className="w-5 h-5 text-neutral-700" />;
      case 'Cloud Storage':
        return <HardDrive className="w-5 h-5 text-neutral-700" />;
      default:
        return <Cpu className="w-5 h-5 text-neutral-700" />;
    }
  };

  const currentConfiguredItem = integrations.find(i => i.id === configuredProviderId);

  // Filtered providers for the overview tab
  const displayedIntegrations = activeCategory === 'All' 
    ? integrations 
    : integrations.filter(i => i.category === activeCategory);

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-5 bg-[#F8F8F7] min-h-full">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER (Matches Reference Image)
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div>
          <h1 className="text-base font-bold text-neutral-900 leading-tight">
            Integration Settings
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Manage third-party services and API connections.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold bg-white border border-[#E5E5E3] text-neutral-800 rounded-md hover:bg-[#FAFAF9] transition-colors shadow-2xs cursor-pointer"
          title="Refresh Integration statuses from backend"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-neutral-500 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Alert Banner */}
      {statusAlert && (
        <div className={`p-3.5 rounded-lg border text-xs flex items-center justify-between gap-3 animate-in fade-in duration-200 ${
          statusAlert.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
            : statusAlert.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-neutral-100 border-neutral-300 text-neutral-900'
        }`}>
          <div className="flex items-center gap-2.5">
            {statusAlert.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-medium">{statusAlert.text}</span>
          </div>
          <button onClick={() => setStatusAlert(null)} className="p-1 hover:opacity-75 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. CATEGORY TABS (Screen D)
         ───────────────────────────────────────────────────────────── */}
      {!configuredProviderId && (
        <div className="border-b border-[#E5E5E3] flex items-center gap-2 overflow-x-auto pb-px">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`py-2 px-3 text-xs font-semibold whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                activeCategory === cat
                  ? 'border-[#181B1F] text-[#181B1F]'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCREEN D: PROVIDER OVERVIEW CARDS (Grid View)
         ───────────────────────────────────────────────────────────── */}
      {!configuredProviderId && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedIntegrations.map((item) => (
            <div 
              key={item.id}
              className="bg-white rounded-lg border border-[#E5E5E3] p-5 shadow-2xs flex flex-col justify-between hover:border-neutral-300 transition-all"
            >
              <div>
                {/* Provider Icon + Name + Toggle */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#FAFAF9] border border-[#E5E5E3] flex items-center justify-center shrink-0">
                      {getProviderIcon(item.id, item.category)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-neutral-900">{item.name}</h3>
                      <p className="text-[11px] text-neutral-500">{item.purpose}</p>
                    </div>
                  </div>

                  {/* Enable/Disable Toggle Switch */}
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={item.is_enabled}
                      onChange={(e) => handleToggle(item)}
                      className="sr-only peer"
                    />
                    <div className="w-8 h-4 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#181B1F]"></div>
                  </label>
                </div>

                {/* Status Badge + Last Tested Info */}
                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
                  <div>{getStatusBadge(item.status)}</div>
                  {item.last_tested && (
                    <span className="text-[10px] text-neutral-400 font-mono">
                      Last tested: {item.last_tested}
                    </span>
                  )}
                </div>

                {item.test_result_message && (
                  <p className="mt-2 text-[11px] text-neutral-600 bg-[#FAFAF9] p-2 rounded border border-[#E5E5E3] line-clamp-2">
                    {item.test_result_message}
                  </p>
                )}
              </div>

              {/* Action Buttons: Configure & Test Connection */}
              <div className="mt-5 pt-3 border-t border-neutral-100 flex items-center gap-2.5">
                <button
                  onClick={() => {
                    if (item.category === 'Other Integrations') {
                      setModalIntegration(item);
                    } else {
                      handleOpenConfig(item);
                    }
                  }}
                  className="flex-1 py-1.5 px-3 bg-[#181B1F] hover:bg-[#2C3138] text-white text-xs font-semibold rounded-md transition-colors text-center cursor-pointer shadow-2xs"
                >
                  Configure
                </button>

                <button
                  onClick={(e) => handleTestConnection(item, e)}
                  disabled={isTesting}
                  className="py-1.5 px-3 bg-white hover:bg-[#FAFAF9] text-neutral-700 border border-[#E5E5E3] text-xs font-medium rounded-md transition-colors cursor-pointer shadow-2xs"
                  title="Run connection handshake test"
                >
                  Test Connection
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCREEN E / F / G / H / I: DETAILED CONFIGURATION FORMS
         ───────────────────────────────────────────────────────────── */}
      {configuredProviderId && currentConfiguredItem && (
        <div className="space-y-5">
          {/* Back Navigation Bar */}
          <button
            onClick={handleBackToOverview}
            className="flex items-center gap-2 text-xs font-semibold text-neutral-800 hover:text-neutral-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Integrations</span>
          </button>

          {/* Form Header Card */}
          <div className="bg-white p-5 rounded-lg border border-[#E5E5E3] shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#FAFAF9] text-neutral-800 flex items-center justify-center border border-[#E5E5E3]">
                  {getProviderIcon(currentConfiguredItem.id, currentConfiguredItem.category)}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-neutral-900">
                    {currentConfiguredItem.name} Integration
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Configure your {currentConfiguredItem.name.toLowerCase()} service provider and notification parameters.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {getStatusBadge(currentConfiguredItem.status)}
              </div>
            </div>

            {/* Email-Specific Subtabs (Configuration | Notification Preferences) */}
            {currentConfiguredItem.id === 'email' && (
              <div className="flex items-center gap-4 mt-4 border-b border-neutral-100 pb-px text-xs font-semibold">
                <button
                  onClick={() => setConfigSubTab('config')}
                  className={`pb-2 border-b-2 transition-colors cursor-pointer ${
                    configSubTab === 'config'
                      ? 'border-[#181B1F] text-[#181B1F]'
                      : 'border-transparent text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  Configuration
                </button>
                <button
                  onClick={() => setConfigSubTab('notifications')}
                  className={`pb-2 border-b-2 transition-colors cursor-pointer ${
                    configSubTab === 'notifications'
                      ? 'border-[#181B1F] text-[#181B1F]'
                      : 'border-transparent text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  Notification Preferences
                </button>
              </div>
            )}

            {/* Subtab 1: Configuration Form */}
            {configSubTab === 'config' && (
              <form onSubmit={handleSaveConfig} className="mt-5 space-y-4 text-xs">
                {/* 1. EMAIL CONFIGURATION (Screen E) */}
                {currentConfiguredItem.id === 'email' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Provider *</label>
                        <select
                          value={editFormData.provider || 'SMTP'}
                          onChange={(e) => setEditFormData({ ...editFormData, provider: e.target.value })}
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        >
                          <option value="SMTP">SMTP (Standard Server)</option>
                          <option value="Amazon SES">Amazon SES (Simple Email Service)</option>
                          <option value="SendGrid">Twilio SendGrid API</option>
                          <option value="Mailgun">Mailgun HTTP Gateway</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Port *</label>
                        <input
                          type="text"
                          required
                          value={editFormData.port || '587'}
                          onChange={(e) => setEditFormData({ ...editFormData, port: e.target.value })}
                          placeholder="e.g. 587 or 465"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Username / SMTP Host User *</label>
                        <input
                          type="text"
                          required
                          value={editFormData.username || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, username: e.target.value })}
                          placeholder="ajinkya@marutipolymers.in"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        />
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Encryption Mode *</label>
                        <select
                          value={editFormData.encryption || 'TLS'}
                          onChange={(e) => setEditFormData({ ...editFormData, encryption: e.target.value })}
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        >
                          <option value="TLS">TLS (STARTTLS Recommended)</option>
                          <option value="SSL">SSL (Secure Sockets Layer)</option>
                          <option value="None">None (Unencrypted)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Password or App Key *</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={editFormData.passwordMasked || ''}
                            onChange={(e) => setEditFormData({ ...editFormData, passwordMasked: e.target.value })}
                            placeholder="Enter SMTP password"
                            className="w-full pl-3 pr-9 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">SMTP Host Server *</label>
                        <input
                          type="text"
                          required
                          value={editFormData.host || 'smtp.gmail.com'}
                          onChange={(e) => setEditFormData({ ...editFormData, host: e.target.value })}
                          placeholder="smtp.gmail.com"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Sender Name *</label>
                        <input
                          type="text"
                          required
                          value={editFormData.senderName || 'Maruti Polymers'}
                          onChange={(e) => setEditFormData({ ...editFormData, senderName: e.target.value })}
                          placeholder="Maruti Polymers"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        />
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Sender Email Address *</label>
                        <input
                          type="email"
                          required
                          value={editFormData.senderEmail || 'no-reply@marutipolymers.in'}
                          onChange={(e) => setEditFormData({ ...editFormData, senderEmail: e.target.value })}
                          placeholder="no-reply@marutipolymers.in"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. SMS CONFIGURATION (Screen F) */}
                {currentConfiguredItem.id === 'sms' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">SMS Gateway Provider *</label>
                        <select
                          value={editFormData.provider || 'Twilio'}
                          onChange={(e) => setEditFormData({ ...editFormData, provider: e.target.value })}
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        >
                          <option value="Twilio">Twilio Global SMS</option>
                          <option value="MSG91">MSG91 (India DLT Certified)</option>
                          <option value="Fast2SMS">Fast2SMS Quick Route</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Sender ID (DLT Header) *</label>
                        <input
                          type="text"
                          required
                          value={editFormData.senderId || 'MARUTI'}
                          onChange={(e) => setEditFormData({ ...editFormData, senderId: e.target.value })}
                          placeholder="e.g. MARUTI"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono uppercase"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Account SID / API Key *</label>
                        <input
                          type="text"
                          value={editFormData.accountSid || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, accountSid: e.target.value })}
                          placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Auth Token / Secret *</label>
                        <input
                          type="password"
                          value={editFormData.authTokenMasked || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, authTokenMasked: e.target.value })}
                          placeholder="••••••••••••••••••••••••••••••••"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. PAYMENT GATEWAY (Screen G) */}
                {currentConfiguredItem.id === 'payment' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Payment Provider *</label>
                        <select
                          value={editFormData.provider || 'Razorpay'}
                          onChange={(e) => setEditFormData({ ...editFormData, provider: e.target.value })}
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        >
                          <option value="Razorpay">Razorpay PG (Standard)</option>
                          <option value="Cashfree">Cashfree Payments</option>
                          <option value="Stripe">Stripe International</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Environment Mode *</label>
                        <select
                          value={editFormData.environment || 'Test'}
                          onChange={(e) => setEditFormData({ ...editFormData, environment: e.target.value })}
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        >
                          <option value="Test">Test (Sandbox Mode)</option>
                          <option value="Live">Live (Production Payments)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Key ID *</label>
                        <input
                          type="text"
                          value={editFormData.keyId || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, keyId: e.target.value })}
                          placeholder="rzp_test_xxxxxxxxxx"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Key Secret *</label>
                        <input
                          type="password"
                          value={editFormData.keySecretMasked || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, keySecretMasked: e.target.value })}
                          placeholder="••••••••••••••••••••••••"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. MAPS & LOCATION (Screen H) */}
                {currentConfiguredItem.id === 'maps' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Location Provider *</label>
                        <select
                          value={editFormData.provider || 'Google Maps'}
                          onChange={(e) => setEditFormData({ ...editFormData, provider: e.target.value })}
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        >
                          <option value="Google Maps">Google Maps Platform</option>
                          <option value="MapmyIndia">MapmyIndia (Mappls)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">API Key *</label>
                        <input
                          type="password"
                          value={editFormData.apiKeyMasked || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, apiKeyMasked: e.target.value })}
                          placeholder="AIzaSyD••••••••••••••••••••••••••••"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. CLOUD STORAGE (Screen I) */}
                {currentConfiguredItem.id === 'storage' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Storage Provider *</label>
                        <select
                          value={editFormData.provider || 'AWS S3'}
                          onChange={(e) => setEditFormData({ ...editFormData, provider: e.target.value })}
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F]"
                        >
                          <option value="AWS S3">AWS S3 (Amazon Web Services)</option>
                          <option value="Google Cloud Storage">Google Cloud Storage (GCS)</option>
                          <option value="Cloudflare R2">Cloudflare R2 (S3-Compatible)</option>
                          <option value="MinIO">MinIO (Private On-Prem Vault)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Bucket / Container Name *</label>
                        <input
                          type="text"
                          value={editFormData.bucketName || 'maruti-polymers-vault'}
                          onChange={(e) => setEditFormData({ ...editFormData, bucketName: e.target.value })}
                          placeholder="maruti-polymers-vault"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Region *</label>
                        <input
                          type="text"
                          value={editFormData.region || 'ap-south-1'}
                          onChange={(e) => setEditFormData({ ...editFormData, region: e.target.value })}
                          placeholder="ap-south-1"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Access Key ID *</label>
                        <input
                          type="text"
                          value={editFormData.accessKeyId || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, accessKeyId: e.target.value })}
                          placeholder="AKIAIOSFODNN7EXAMPLE"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-neutral-700 font-semibold mb-1">Secret Access Key *</label>
                        <input
                          type="password"
                          value={editFormData.secretAccessKeyMasked || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, secretAccessKeyMasked: e.target.value })}
                          placeholder="••••••••••••••••••••••••••••••••"
                          className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md focus:outline-none focus:ring-1 focus:ring-[#181B1F] font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-4 py-2 bg-[#181B1F] hover:bg-[#2C3138] text-white font-semibold rounded-md shadow-2xs transition-colors cursor-pointer flex items-center gap-2"
                  >
                    {isSaving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Configuration</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTestConnection(currentConfiguredItem)}
                    disabled={isTesting}
                    className="px-4 py-2 bg-white border border-[#E5E5E3] hover:bg-[#FAFAF9] text-neutral-800 font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-2 shadow-2xs"
                  >
                    {isTesting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                    <span>Test Connection</span>
                  </button>

                  {currentConfiguredItem.id === 'email' && (
                    <button
                      type="button"
                      onClick={handleSendTestEmail}
                      disabled={isSendingTestEmail}
                      className="px-4 py-2 bg-white border border-[#181B1F] text-[#181B1F] hover:bg-neutral-50 font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-2 shadow-2xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSendingTestEmail ? 'Sending...' : 'Send Test Email'}</span>
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* Subtab 2: Notification Preferences Table (Screen E) */}
            {configSubTab === 'notifications' && currentConfiguredItem.id === 'email' && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-neutral-900">Email Notification Triggers</h3>
                  <span className="text-[11px] text-neutral-500">Live system hooks trigger email dispatches automatically.</span>
                </div>

                <div className="bg-white rounded-lg border border-[#E5E5E3] overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#FAFAF9] border-b border-[#E5E5E3] text-[11px] font-semibold text-neutral-600">
                        <th className="py-2.5 px-4">Event</th>
                        <th className="py-2.5 px-4">Description</th>
                        <th className="py-2.5 px-4 text-center">Enabled</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E3]">
                      {emailNotifications.map((notif) => (
                        <tr key={notif.id} className="hover:bg-[#FAFAF9] transition-colors">
                          <td className="py-3 px-4 font-bold text-neutral-900">{notif.event_name}</td>
                          <td className="py-3 px-4 text-neutral-600">{notif.description}</td>
                          <td className="py-3 px-4 text-center">
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={notif.is_enabled}
                                onChange={() => handleNotificationToggle(notif)}
                                className="sr-only peer"
                              />
                              <div className="w-8 h-4 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#181B1F]"></div>
                            </label>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SCREEN J: OTHER INTEGRATIONS MODAL CONFIGURATION
         ───────────────────────────────────────────────────────────── */}
      {modalIntegration && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setModalIntegration(null)}
          />

          <div className="relative w-full max-w-lg bg-white rounded-lg shadow-xl p-6 z-10 space-y-4 border border-[#E5E5E3] animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#FAFAF9] text-neutral-800 flex items-center justify-center border border-[#E5E5E3]">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-neutral-900">{modalIntegration.name} Integration</h3>
                  <p className="text-xs text-neutral-500">{modalIntegration.purpose}</p>
                </div>
              </div>

              <button
                onClick={() => setModalIntegration(null)}
                className="p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-700 font-semibold mb-1">Provider Type</label>
                <input
                  type="text"
                  disabled
                  value={modalIntegration.provider}
                  className="w-full px-3 py-2 bg-neutral-50 border border-[#E5E5E3] rounded-md font-medium text-neutral-700"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">Connection Endpoint / URL</label>
                <input
                  type="text"
                  defaultValue={modalIntegration.config?.domain || modalIntegration.config?.host || 'https://api.marutipolymers.in'}
                  className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md font-mono"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-semibold mb-1">Access Token / API Key</label>
                <input
                  type="password"
                  defaultValue={modalIntegration.config?.permanentTokenMasked || modalIntegration.config?.clientSecretMasked || '••••••••••••••••'}
                  placeholder="Enter secret token"
                  className="w-full px-3 py-2 border border-[#E5E5E3] rounded-md font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalIntegration(null)}
                className="px-4 py-2 bg-white border border-[#E5E5E3] hover:bg-[#FAFAF9] text-neutral-700 font-medium rounded-md text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  handleTestConnection(modalIntegration);
                  setModalIntegration(null);
                }}
                className="px-4 py-2 bg-[#181B1F] hover:bg-[#2C3138] text-white font-semibold rounded-md text-xs cursor-pointer shadow-2xs"
              >
                Save & Verify
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
