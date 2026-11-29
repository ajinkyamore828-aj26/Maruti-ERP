import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Bell, 
  ChevronDown, 
  User, 
  Settings, 
  KeyRound, 
  LogOut, 
  Shield, 
  UserCheck, 
  AlertTriangle,
  Building2,
  ChevronRight,
  X,
  Layers,
  Cpu,
  Gauge,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Receipt,
  BarChart3,
  Boxes,
  Sliders,
  Network,
  Package,
  Clock,
  ArrowRight,
  Sparkles,
  Command,
  Menu
} from 'lucide-react';
import { NavItemKey } from './Sidebar';
import { CalendarPicker } from '../common/CalendarPicker';
import { globalSearch, GlobalSearchResult } from '../../api/client';
import { StatusBadge } from '../common/StatusBadge';

interface HeaderProps {
  activeTab: NavItemKey;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  dateFilter?: string;
  onDateFilterChange?: (filter: string) => void;
  onNavigateTab?: (tab: NavItemKey) => void;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  activeTab, 
  searchQuery, 
  onSearchChange,
  dateFilter = 'Last 7 Days',
  onDateFilterChange,
  onNavigateTab,
  onToggleMobileMenu
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [internalDateFilter, setInternalDateFilter] = useState(dateFilter);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  
  // Interactive Search & Command Palette States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<GlobalSearchResult | null>(null);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  const activeFilterValue = onDateFilterChange ? dateFilter : internalDateFilter;

  const calendarDateMap: Record<string, string> = {
    'Last 7 Days': '15 Apr – 21 Apr 2025',
    'This Month': '01 Apr – 21 Apr 2025',
    'Last 30 Days': '22 Mar – 21 Apr 2025',
    'This Financial Year': '01 Apr 2024 – 31 Mar 2025'
  };

  const calendarDisplayValue = calendarDateMap[activeFilterValue] || 'Mon, 21 Apr 2025';

  const breadcrumbMap: Record<NavItemKey, { section: string; title: string }> = {
    dashboard: { section: 'Operations', title: 'Overview' },
    inventory: { section: 'Operations', title: 'Inventory' },
    production: { section: 'Operations', title: 'Production' },
    machines: { section: 'Operations', title: 'Machines & OEE' },
    quality: { section: 'Operations', title: 'Quality Control' },
    procurement: { section: 'Commercial', title: 'Procurement' },
    dispatch: { section: 'Operations', title: 'Dispatch' },
    crm: { section: 'Commercial', title: 'Sales & CRM' },
    invoicing: { section: 'Commercial', title: 'Invoicing & Accounting' },
    reports: { section: 'Commercial', title: 'Reports & Analytics' },
    masters: { section: 'System', title: 'Masters' },
    admin: { section: 'Administration', title: 'Business Settings' },
    users: { section: 'Administration', title: 'Users & Permissions' },
    roles: { section: 'Administration', title: 'Roles & Permissions' },
    profile: { section: 'Administration', title: 'My Profile' },
    audit: { section: 'Administration', title: 'Audit Logs' },
    integrations: { section: 'Administration', title: 'Integrations' }
  };

  const current = breadcrumbMap[activeTab] || breadcrumbMap.dashboard;

  // 1. Keyboard shortcut: Ctrl+K / Cmd+K to focus search, Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 2. Click outside handlers
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
      if (
        searchContainerRef.current && 
        !searchContainerRef.current.contains(e.target as Node) &&
        !mobileSearchRef.current?.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 3. Debounced Global Search API query
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const res = await globalSearch(searchQuery);
        if (active) {
          setSearchResults(res);
        }
      } catch (err) {
        console.error('Search request failed:', err);
      } finally {
        if (active) setSearchLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleSignOut = () => {
    localStorage.removeItem('maruti_erp_token');
    window.location.reload();
  };

  const handleSelectNav = (tab: NavItemKey, newSearchQuery?: string) => {
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
    if (newSearchQuery !== undefined) {
      onSearchChange(newSearchQuery);
    }
    if (onNavigateTab) {
      onNavigateTab(tab);
    }
  };

  // Helper to render icon dynamically for modules
  const getModuleIcon = (iconName: string) => {
    switch (iconName) {
      case 'LayoutDashboard': return <BarChart3 className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Layers': return <Layers className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Cpu': return <Cpu className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Gauge': return <Gauge className="w-3.5 h-3.5 text-neutral-500" />;
      case 'ShieldCheck': return <ShieldCheck className="w-3.5 h-3.5 text-neutral-500" />;
      case 'ShoppingBag': return <ShoppingBag className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Truck': return <Truck className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Users': return <User className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Receipt': return <Receipt className="w-3.5 h-3.5 text-neutral-500" />;
      case 'BarChart3': return <BarChart3 className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Boxes': return <Boxes className="w-3.5 h-3.5 text-neutral-500" />;
      case 'UserCheck': return <UserCheck className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Lock': return <Shield className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Shield': return <Shield className="w-3.5 h-3.5 text-neutral-500" />;
      case 'Network': return <Network className="w-3.5 h-3.5 text-neutral-500" />;
      default: return <Command className="w-3.5 h-3.5 text-neutral-500" />;
    }
  };

  const hasAnyResults = searchResults && (
    (searchResults.modules?.length || 0) > 0 ||
    (searchResults.products?.length || 0) > 0 ||
    (searchResults.materials?.length || 0) > 0 ||
    (searchResults.workOrders?.length || 0) > 0 ||
    (searchResults.customers?.length || 0) > 0 ||
    (searchResults.invoices?.length || 0) > 0 ||
    (searchResults.machines?.length || 0) > 0 ||
    (searchResults.users?.length || 0) > 0
  );

  const renderSearchResultsList = (isMobileView = false) => (
    <>
      {/* Quick Navigation Modules */}
      {searchResults?.modules && searchResults.modules.length > 0 && (
        <div className="p-2 sm:p-2.5">
          <div className="px-2 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
            Modules &amp; Pages
          </div>
          <div className={`grid ${isMobileView ? 'grid-cols-1 gap-1.5' : 'grid-cols-2 gap-1'} mt-0.5`}>
            {searchResults.modules.map((m) => (
              <button
                key={m.key}
                onClick={() => handleSelectNav(m.key as NavItemKey)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left hover:bg-[#F4F4F5] active:bg-neutral-200 transition-colors cursor-pointer group"
              >
                <div className="p-1.5 rounded bg-neutral-100 group-hover:bg-neutral-200 text-neutral-700 transition-colors">
                  {getModuleIcon(m.icon)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-neutral-900 truncate text-xs">{m.title}</p>
                  <p className="text-[10px] text-neutral-400 truncate">{m.section}</p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-neutral-300 group-hover:text-neutral-700 transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Finished Goods (Products) */}
      {searchResults?.products && searchResults.products.length > 0 && (
        <div className="p-2 sm:p-2.5">
          <div className="px-2 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Finished Products ({searchResults.products.length})</span>
            <span className="text-[10px] text-neutral-400 font-normal">Jump to Masters</span>
          </div>
          <div className="space-y-1 mt-0.5">
            {searchResults.products.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectNav('masters', p.name)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left hover:bg-[#F4F4F5] active:bg-neutral-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Package className="w-4 h-4 text-neutral-500 shrink-0" />
                  <div className="truncate">
                    <span className="font-mono font-semibold text-neutral-900 mr-2">{p.sku}</span>
                    <span className="text-neutral-800 font-medium">{p.name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-[11px] font-mono text-neutral-500">
                    Stock: <strong>{p.current_stock.toLocaleString('en-IN')}</strong> {p.unit}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 rounded text-neutral-600 border border-neutral-200">
                    {p.category}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Raw Materials */}
      {searchResults?.materials && searchResults.materials.length > 0 && (
        <div className="p-2 sm:p-2.5">
          <div className="px-2 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Raw Materials ({searchResults.materials.length})</span>
            <span className="text-[10px] text-neutral-400 font-normal">Jump to Inventory</span>
          </div>
          <div className="space-y-1 mt-0.5">
            {searchResults.materials.map((m) => (
              <button
                key={m.id}
                onClick={() => handleSelectNav('inventory', m.material_code)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left hover:bg-[#F4F4F5] active:bg-neutral-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Layers className="w-4 h-4 text-neutral-500 shrink-0" />
                  <div className="truncate">
                    <span className="font-mono font-semibold text-neutral-900 mr-2">{m.material_code}</span>
                    <span className="text-neutral-800 font-medium">{m.material_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-[11px] font-mono text-neutral-600 font-bold">
                    {m.current_stock.toLocaleString('en-IN')} {m.unit}
                  </span>
                  <StatusBadge status={m.status} size="sm" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Work Orders */}
      {searchResults?.workOrders && searchResults.workOrders.length > 0 && (
        <div className="p-2 sm:p-2.5">
          <div className="px-2 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Work Orders ({searchResults.workOrders.length})</span>
            <span className="text-[10px] text-neutral-400 font-normal">Jump to Production</span>
          </div>
          <div className="space-y-1 mt-0.5">
            {searchResults.workOrders.map((wo) => (
              <button
                key={wo.id}
                onClick={() => handleSelectNav('production', wo.wo_number)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left hover:bg-[#F4F4F5] active:bg-neutral-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Cpu className="w-4 h-4 text-neutral-500 shrink-0" />
                  <div className="truncate">
                    <span className="font-mono font-semibold text-neutral-900 mr-2">{wo.wo_number}</span>
                    <span className="text-neutral-700">{wo.product_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-[11px] font-mono text-neutral-500">
                    {wo.planned_qty.toLocaleString('en-IN')} pcs
                  </span>
                  <StatusBadge status={wo.status} size="sm" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Customers */}
      {searchResults?.customers && searchResults.customers.length > 0 && (
        <div className="p-2 sm:p-2.5">
          <div className="px-2 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Customers ({searchResults.customers.length})</span>
            <span className="text-[10px] text-neutral-400 font-normal">Jump to CRM</span>
          </div>
          <div className="space-y-1 mt-0.5">
            {searchResults.customers.map((c) => (
              <button
                key={c.id}
                onClick={() => handleSelectNav('crm', c.customer_name)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left hover:bg-[#F4F4F5] active:bg-neutral-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <User className="w-4 h-4 text-neutral-500 shrink-0" />
                  <div className="truncate">
                    <span className="font-mono font-semibold text-neutral-900 mr-2">{c.customer_code}</span>
                    <span className="text-neutral-800 font-medium">{c.customer_name}</span>
                    <span className="text-[11px] text-neutral-400 ml-2">({c.city})</span>
                  </div>
                </div>
                <div className="text-[11px] text-neutral-500 shrink-0 ml-2 font-mono">
                  {c.phone || c.contact_person}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Invoices */}
      {searchResults?.invoices && searchResults.invoices.length > 0 && (
        <div className="p-2 sm:p-2.5">
          <div className="px-2 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Tax Invoices ({searchResults.invoices.length})</span>
            <span className="text-[10px] text-neutral-400 font-normal">Jump to Invoicing</span>
          </div>
          <div className="space-y-1 mt-0.5">
            {searchResults.invoices.map((inv) => (
              <button
                key={inv.id}
                onClick={() => handleSelectNav('invoicing', inv.invoice_number)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left hover:bg-[#F4F4F5] active:bg-neutral-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Receipt className="w-4 h-4 text-neutral-500 shrink-0" />
                  <div className="truncate">
                    <span className="font-mono font-semibold text-neutral-900 mr-2">{inv.invoice_number}</span>
                    <span className="text-neutral-700">{inv.customer_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-[11px] font-mono font-bold text-neutral-900">
                    ₹ {inv.total_amount?.toLocaleString('en-IN')}
                  </span>
                  <StatusBadge status={inv.payment_status} size="sm" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Machines */}
      {searchResults?.machines && searchResults.machines.length > 0 && (
        <div className="p-2 sm:p-2.5">
          <div className="px-2 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Plant Machines ({searchResults.machines.length})</span>
            <span className="text-[10px] text-neutral-400 font-normal">Jump to Machines</span>
          </div>
          <div className="space-y-1 mt-0.5">
            {searchResults.machines.map((m) => (
              <button
                key={m.id}
                onClick={() => handleSelectNav('machines', m.machine_code)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left hover:bg-[#F4F4F5] active:bg-neutral-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Gauge className="w-4 h-4 text-neutral-500 shrink-0" />
                  <div className="truncate">
                    <span className="font-mono font-semibold text-neutral-900 mr-2">{m.machine_code}</span>
                    <span className="text-neutral-800 font-medium">{m.machine_name}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-[10px] text-neutral-500">{m.type}</span>
                  <StatusBadge status={m.status} size="sm" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Users */}
      {searchResults?.users && searchResults.users.length > 0 && (
        <div className="p-2 sm:p-2.5">
          <div className="px-2 py-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Employees &amp; Users ({searchResults.users.length})</span>
            <span className="text-[10px] text-neutral-400 font-normal">Jump to Users</span>
          </div>
          <div className="space-y-1 mt-0.5">
            {searchResults.users.map((u) => (
              <button
                key={u.id}
                onClick={() => handleSelectNav('users', u.full_name)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left hover:bg-[#F4F4F5] active:bg-neutral-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <UserCheck className="w-4 h-4 text-neutral-500 shrink-0" />
                  <div className="truncate">
                    <span className="font-semibold text-neutral-900 mr-2">{u.full_name}</span>
                    <span className="text-[11px] text-neutral-500 font-mono">@{u.username}</span>
                  </div>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 bg-neutral-100 rounded text-neutral-600 border border-neutral-200">
                  {u.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {searchQuery && !hasAnyResults && !searchLoading && (
        <div className="py-8 px-4 text-center">
          <Search className="w-6 h-6 text-neutral-300 mx-auto mb-2" />
          <p className="text-xs font-semibold text-neutral-700">No records found matching "{searchQuery}"</p>
          <p className="text-[11px] text-neutral-400 mt-1 max-w-xs mx-auto">
            Try searching for an SKU (e.g. FG-100), material (PP), work order (WO-0045), customer name or invoice.
          </p>
        </div>
      )}
    </>
  );

  return (
    <>
      <header className="h-14 bg-white border-b border-[#E5E5E3] px-3 sm:px-5 flex items-center justify-between shrink-0 select-none relative z-30">
        {/* 1. Left Breadcrumbs with Mobile Hamburger Button */}
        <div className="flex items-center gap-1.5 text-xs min-w-0">
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="md:hidden p-1.5 -ml-1 mr-0.5 rounded-md text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
              title="Toggle navigation menu"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          <span className="text-neutral-500 font-medium hidden sm:inline">{current.section}</span>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400 hidden sm:inline shrink-0" />
          <span className="text-neutral-900 font-semibold truncate max-w-[120px] sm:max-w-none">{current.title}</span>

          {/* Active mobile search filter badge */}
          {searchQuery && (
            <div 
              onClick={() => setIsMobileSearchOpen(true)}
              className="md:hidden flex items-center gap-1 bg-[#181B1F] text-white px-2 py-0.5 rounded text-[10px] font-medium shrink-0 cursor-pointer animate-in fade-in"
              title="Filter active. Tap to view or clear"
            >
              <span className="truncate max-w-[75px]">"{searchQuery}"</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSearchChange('');
                }}
                className="text-neutral-300 hover:text-white p-0.5 cursor-pointer"
                title="Clear filter"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
        </div>

      {/* 2. Interactive Global Command & Search Input (Desktop) */}
      <div className="w-96 relative hidden md:block" ref={searchContainerRef}>
        <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onFocus={() => setIsSearchOpen(true)}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setIsSearchOpen(true);
          }}
          placeholder="Search anything... (Ctrl+K)"
          className="w-full bg-[#F7F7F6] border border-[#E5E5E3] rounded-md pl-8 pr-16 py-1.5 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:bg-white transition-all shadow-2xs"
        />

        {/* Clear or Shortcut Badge */}
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                searchInputRef.current?.focus();
              }}
              className="p-1 rounded text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="w-3 h-3" />
            </button>
          ) : (
            <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-medium text-neutral-400 bg-neutral-200/60 rounded border border-neutral-300/40">
              Ctrl+K
            </span>
          )}
        </div>

        {/* 2.1 Floating Command & Search Dropdown Palette (Desktop) */}
        {isSearchOpen && (
          <div className="absolute left-0 top-full mt-1.5 w-[560px] max-w-[90vw] bg-white rounded-lg shadow-2xl border border-[#E5E5E3] overflow-hidden z-50 text-xs animate-in fade-in slide-in-from-top-1 duration-150">
            {/* Palette Header with Status */}
            <div className="px-3.5 py-2 bg-[#FAFAF9] border-b border-[#E5E5E3] flex items-center justify-between text-[11px] text-neutral-500">
              <span className="font-semibold text-neutral-700 flex items-center gap-1.5">
                <Search className="w-3 h-3 text-neutral-500" />
                {searchQuery ? `Searching for "${searchQuery}"` : 'Quick Navigation & Global Search'}
              </span>
              {searchLoading && (
                <span className="flex items-center gap-1 text-[10px] text-neutral-400">
                  <span className="w-2.5 h-2.5 border-2 border-neutral-400 border-t-transparent rounded-full animate-spin" />
                  Searching...
                </span>
              )}
            </div>

            {/* Scrollable Results Container */}
            <div className="max-h-[380px] overflow-y-auto divide-y divide-[#E5E5E3]/60">
              {renderSearchResultsList(false)}
            </div>

            {/* Palette Footer Shortcuts */}
            <div className="px-3.5 py-1.5 bg-[#FAFAF9] border-t border-[#E5E5E3] flex items-center justify-between text-[10px] text-neutral-400 font-mono">
              <span>Press <strong className="text-neutral-600">Esc</strong> to close</span>
              <span>Click result to navigate directly</span>
            </div>
          </div>
        )}
      </div>

      {/* 3. Right Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Plant Location Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-neutral-700 bg-[#F7F7F6] border border-[#E5E5E3] rounded-md">
          <Building2 className="w-3.5 h-3.5 text-neutral-500" />
          <span>Plant 1 - Shiroli</span>
        </div>

        {/* Calendar Date Picker */}
        <div className="hidden xl:block">
          <CalendarPicker mode="single" value={calendarDisplayValue} align="right" />
        </div>

        {/* Mobile Search Toggle Button */}
        <button
          onClick={() => {
            setIsMobileSearchOpen(true);
            setIsSearchOpen(true);
          }}
          className="md:hidden p-1.5 rounded-md text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
          title="Search"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Date Filter Dropdown (Hidden on small phones to preserve layout space) */}
        <div className="relative hidden sm:block">
          <select
            value={activeFilterValue}
            onChange={(e) => {
              if (onDateFilterChange) {
                onDateFilterChange(e.target.value);
              } else {
                setInternalDateFilter(e.target.value);
              }
            }}
            className="text-xs font-medium bg-white border border-[#E5E5E3] rounded-md px-2.5 py-1.5 pr-7 text-neutral-800 hover:border-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer appearance-none shadow-xs transition-all"
          >
            <option value="Last 7 Days">Last 7 Days</option>
            <option value="This Month">This Month</option>
            <option value="Last 30 Days">Last 30 Days</option>
            <option value="This Financial Year">This Financial Year</option>
          </select>
          <ChevronDown className="w-3 h-3 text-neutral-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-transparent hover:border-[#E5E5E3] transition-colors relative cursor-pointer text-xs"
            title="Notifications"
          >
            <Bell className="w-3.5 h-3.5 text-amber-600" />
            <span className="font-medium hidden sm:inline">Alerts</span>
            <span className="text-[10px] bg-[#FFF7E8] text-[#8C5E14] border border-[#F6E3B8] font-bold px-1.5 py-0.2 rounded-full">2</span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-20px)] bg-white rounded-lg shadow-xl border border-neutral-200 p-3.5 z-50 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100 font-semibold text-neutral-800">
                <span>Operational Alerts</span>
                <span className="text-[10px] bg-[#FDF0ED] text-[#9E3624] font-bold px-1.5 py-0.5 rounded border border-[#F4CCC4]">2 New</span>
              </div>
              <div className="mt-2 space-y-2">
                <div className="p-2.5 bg-[#FFF7E8] rounded border border-[#F6E3B8] flex gap-2 items-start">
                  <AlertTriangle className="w-4 h-4 text-[#8C5E14] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#8C5E14]">Low Stock: PP Resin</p>
                    <p className="text-neutral-600 text-[11px]">Current stock (2,500 kg) is below reorder threshold (3,000 kg).</p>
                  </div>
                </div>
                <div className="p-2.5 bg-[#FDF0ED] rounded border border-[#F4CCC4] flex gap-2 items-start">
                  <AlertTriangle className="w-4 h-4 text-[#9E3624] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#9E3624]">Maintenance Due: TF-01</p>
                    <p className="text-neutral-600 text-[11px]">Thermoformer Line 1 hydraulic service scheduled for 24 Apr.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Identity Menu Pill */}
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowProfileMenu(!showProfileMenu);
            }}
            className="flex items-center gap-2 pl-2 border-l border-neutral-200 hover:opacity-90 transition-opacity cursor-pointer group text-left"
            title="Click to open My Profile or view account options"
          >
            <div className="w-7 h-7 rounded-full bg-[#181B1F] text-white flex items-center justify-center font-bold text-[11px] shadow-xs shrink-0">
              KP
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-neutral-800 leading-tight">
                Krishnat Patil
              </span>
              <span className="text-[10px] text-neutral-500 leading-none">
                Admin
              </span>
            </div>
          </button>

          {/* Profile Dropdown Menu */}
          {showProfileMenu && (
            <div 
              className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-20px)] bg-white rounded-lg shadow-xl border border-neutral-200 py-1.5 z-50 text-left animate-in fade-in duration-100 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-3.5 py-2 border-b border-neutral-100">
                <p className="font-bold text-neutral-900">Krishnat Patil</p>
                <p className="text-[11px] text-neutral-500 font-mono">krishnat@marutipolymers.in</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (onNavigateTab) onNavigateTab('profile');
                  }}
                  className="w-full px-3.5 py-1.5 text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-neutral-500" />
                  <span>My Profile</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (onNavigateTab) onNavigateTab('users');
                  }}
                  className="w-full px-3.5 py-1.5 text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-neutral-500" />
                  <span>User Accounts</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    if (onNavigateTab) onNavigateTab('admin');
                  }}
                  className="w-full px-3.5 py-1.5 text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-neutral-500" />
                  <span>Business Settings</span>
                </button>
              </div>

              <div className="py-1 border-t border-neutral-100">
                <button
                  onClick={handleSignOut}
                  className="w-full px-3.5 py-1.5 text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>

    {/* Mobile Search Overlay Modal */}
    {isMobileSearchOpen && (
      <div 
        ref={mobileSearchRef}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs md:hidden flex flex-col animate-in fade-in duration-150"
      >
        {/* Top Search Input Bar */}
        <div className="bg-white border-b border-[#E5E5E3] px-3.5 py-2.5 flex items-center gap-2 shadow-sm shrink-0">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search anything... (Ctrl+K)"
              className="w-full bg-[#F7F7F6] border border-[#E5E5E3] rounded-md pl-9 pr-8 py-2 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:bg-white"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                title="Clear search query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>

          {searchLoading && (
            <span className="w-4 h-4 border-2 border-neutral-700 border-t-transparent rounded-full animate-spin shrink-0" />
          )}

          <button
            onClick={() => setIsMobileSearchOpen(false)}
            className="text-xs font-semibold text-neutral-700 hover:text-neutral-900 px-2 py-1.5 cursor-pointer shrink-0"
          >
            Cancel
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-white divide-y divide-[#E5E5E3]/70">
          {/* If search query entered: option to filter current active view */}
          {searchQuery && (
            <button
              onClick={() => setIsMobileSearchOpen(false)}
              className="w-full px-4 py-2.5 bg-neutral-50 hover:bg-neutral-100 flex items-center justify-between text-left border-b border-[#E5E5E3] cursor-pointer"
            >
              <div className="min-w-0 pr-2">
                <p className="text-xs text-neutral-800 font-medium">
                  Filter current view by <strong className="text-neutral-900">"{searchQuery}"</strong>
                </p>
                <p className="text-[10px] text-neutral-500">Tap to view filtered records in active module</p>
              </div>
              <span className="text-[11px] font-semibold text-neutral-700 bg-white border border-[#E5E5E3] px-2 py-1 rounded shrink-0 shadow-2xs">
                Apply &rarr;
              </span>
            </button>
          )}

          {/* When search query is empty on mobile: Show Quick Navigation + Search Suggestions */}
          {!searchQuery && (
            <div className="p-4 space-y-4">
              <div>
                <h3 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                  Quick Navigation
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'dashboard', label: 'Overview', icon: 'LayoutDashboard' },
                    { key: 'inventory', label: 'Inventory', icon: 'Layers' },
                    { key: 'production', label: 'Production', icon: 'Cpu' },
                    { key: 'machines', label: 'Machines & OEE', icon: 'Gauge' },
                    { key: 'quality', label: 'Quality Control', icon: 'ShieldCheck' },
                    { key: 'procurement', label: 'Procurement', icon: 'ShoppingBag' },
                    { key: 'dispatch', label: 'Dispatch', icon: 'Truck' },
                    { key: 'crm', label: 'Sales & CRM', icon: 'Users' },
                    { key: 'invoicing', label: 'Invoicing', icon: 'Receipt' },
                    { key: 'reports', label: 'Reports', icon: 'BarChart3' },
                    { key: 'masters', label: 'Masters', icon: 'Boxes' },
                    { key: 'users', label: 'Users', icon: 'UserCheck' }
                  ].map((item) => (
                    <button
                      key={item.key}
                      onClick={() => handleSelectNav(item.key as NavItemKey)}
                      className="flex items-center gap-2 p-2 rounded-md border border-[#E5E5E3] hover:bg-neutral-50 text-left cursor-pointer transition-colors"
                    >
                      <div className="p-1 rounded bg-neutral-100 text-neutral-600">
                        {getModuleIcon(item.icon)}
                      </div>
                      <span className="text-xs font-semibold text-neutral-800 truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
                  Popular Searches
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {['PP Resin', 'HIPS Sheet', 'WO-0045', 'LDPE Film', 'Shiv Enterprises', 'INV-2025-001', 'TF-01'].map((chip) => (
                    <button
                      key={chip}
                      onClick={() => onSearchChange(chip)}
                      className="px-2.5 py-1 text-xs bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-full border border-neutral-200 cursor-pointer transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* If query has search results */}
          {searchQuery && renderSearchResultsList(true)}
        </div>
      </div>
    )}
  </>
  );
};
