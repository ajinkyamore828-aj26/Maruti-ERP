import React from 'react';
import { 
  LayoutDashboard, 
  Layers, 
  Cpu, 
  Gauge, 
  Users, 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  Receipt, 
  BarChart3, 
  Boxes, 
  Settings,
  Shield,
  Sliders,
  Network,
  Lock,
  UserCheck,
  CircleDot,
  X
} from 'lucide-react';

export type NavItemKey = 
  | 'dashboard'
  | 'inventory'
  | 'production'
  | 'machines'
  | 'crm'
  | 'procurement'
  | 'quality'
  | 'dispatch'
  | 'invoicing'
  | 'reports'
  | 'masters'
  | 'admin'
  | 'users'
  | 'roles'
  | 'profile'
  | 'audit'
  | 'integrations';

interface SidebarProps {
  activeTab: NavItemKey;
  onSelectTab: (tab: NavItemKey) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavSection {
  title: string;
  items: {
    key: NavItemKey;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[];
}

const navSections: NavSection[] = [
  {
    title: 'OPERATIONS',
    items: [
      { key: 'dashboard', label: 'Overview', icon: LayoutDashboard },
      { key: 'inventory', label: 'Inventory', icon: Layers },
      { key: 'production', label: 'Production', icon: Cpu },
      { key: 'machines', label: 'Machines & OEE', icon: Gauge },
      { key: 'quality', label: 'Quality Control', icon: ShieldCheck },
      { key: 'procurement', label: 'Procurement', icon: ShoppingBag },
      { key: 'dispatch', label: 'Dispatch', icon: Truck },
    ]
  },
  {
    title: 'COMMERCIAL',
    items: [
      { key: 'crm', label: 'Sales & CRM', icon: Users },
      { key: 'invoicing', label: 'Invoicing & Accounting', icon: Receipt },
      { key: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    ]
  },
  {
    title: 'SYSTEM',
    items: [
      { key: 'masters', label: 'Masters', icon: Boxes },
      { key: 'users', label: 'Users & Permissions', icon: UserCheck },
      { key: 'admin', label: 'Business Settings', icon: Sliders },
      { key: 'audit', label: 'Audit Logs', icon: Shield },
      { key: 'integrations', label: 'Integrations', icon: Network },
    ]
  }
];

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  onSelectTab,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const handleItemClick = (key: NavItemKey) => {
    onSelectTab(key);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* Persistent Desktop / Slide-in Mobile Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 
        w-64 md:w-56 bg-[#181B1F] text-neutral-300 flex flex-col shrink-0 select-none border-r border-[#24282F]
        transition-transform duration-200 ease-in-out shadow-2xl md:shadow-none
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Brand Header */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-[#24282F]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-md bg-white border border-neutral-700/80 flex items-center justify-center p-0.5 shadow-xs shrink-0 overflow-hidden">
              <img 
                src="/images/maruti-emblem.png" 
                alt="Maruti Polymers Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-white font-bold text-xs tracking-wider leading-tight truncate">
                MARUTI POLYMERS
              </span>
              <span className="text-[10px] text-neutral-400 font-medium tracking-widest uppercase">
                ERP
              </span>
            </div>
          </div>

          {/* Mobile Close Button */}
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="md:hidden p-1.5 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              title="Close menu"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 py-3 px-2 space-y-4 overflow-y-auto">
          {navSections.map((section) => (
            <div key={section.title} className="space-y-0.5">
              <div className="px-2.5 pb-1 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
                {section.title}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.key || 
                  (item.key === 'users' && activeTab === 'roles');

                return (
                  <button
                    key={item.key}
                    onClick={() => handleItemClick(item.key)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer text-left ${
                      isActive
                        ? 'bg-[#282D35] text-white font-semibold shadow-xs'
                        : 'text-neutral-400 hover:text-white hover:bg-[#20242A]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-neutral-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Version & Status Footer */}
        <div className="p-3 border-t border-[#24282F] flex items-center justify-between text-[11px] text-neutral-400">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>Plant 1 - Shiroli</span>
          </div>
          <span className="font-mono text-[10px] text-neutral-500">v1.2</span>
        </div>
      </aside>
    </>
  );
};
