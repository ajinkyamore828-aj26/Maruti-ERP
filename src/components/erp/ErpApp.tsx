import React, { useState } from 'react';
import { Sidebar, NavItemKey } from '../layout/Sidebar';
import { Header } from '../layout/Header';

// 10 Module Views + Quality & Masters
import { DashboardView } from '../modules/dashboard/DashboardView';
import { InventoryView } from '../modules/inventory/InventoryView';
import { ProductionView } from '../modules/production/ProductionView';
import { MachinesView } from '../modules/machines/MachinesView';
import { CrmView } from '../modules/crm/CrmView';
import { FulfillmentView } from '../modules/fulfillment/FulfillmentView';
import { InvoicingView } from '../modules/invoicing/InvoicingView';
import { ReportsView } from '../modules/reports/ReportsView';
import { ProcurementView } from '../modules/procurement/ProcurementView';
import { AdminView } from '../modules/admin/AdminView';
import { QualityView } from '../modules/quality/QualityView';
import { MastersView } from '../modules/masters/MastersView';
import { UsersManagementView } from '../modules/admin/UsersManagementView';
import { RolesPermissionsView } from '../modules/admin/RolesPermissionsView';
import { MyProfileView } from '../modules/admin/MyProfileView';
import { AuditLogsView } from '../modules/admin/AuditLogsView';
import { IntegrationsView } from '../modules/admin/IntegrationsView';

export const ErpApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavItemKey>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('Last 7 Days');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView dateFilter={dateFilter} onNavigateTab={(tab) => setActiveTab(tab)} />;
      case 'inventory':
        return <InventoryView globalSearch={searchQuery} />;
      case 'production':
        return <ProductionView globalSearch={searchQuery} />;
      case 'machines':
        return <MachinesView globalSearch={searchQuery} />;
      case 'crm':
        return <CrmView globalSearch={searchQuery} />;
      case 'procurement':
        return <ProcurementView globalSearch={searchQuery} />;
      case 'quality':
        return <QualityView globalSearch={searchQuery} />;
      case 'dispatch':
        return <FulfillmentView globalSearch={searchQuery} />;
      case 'invoicing':
        return <InvoicingView globalSearch={searchQuery} />;
      case 'reports':
        return <ReportsView dateFilter={dateFilter} />;
      case 'masters':
        return <MastersView globalSearch={searchQuery} />;
      case 'admin':
        return <AdminView initialTab="settings" onNavigateTab={setActiveTab} globalSearch={searchQuery} />;
      case 'users':
        return <AdminView initialTab="users" onNavigateTab={setActiveTab} globalSearch={searchQuery} />;
      case 'roles':
        return <AdminView initialTab="roles" onNavigateTab={setActiveTab} globalSearch={searchQuery} />;
      case 'profile':
        return <MyProfileView />;
      case 'audit':
        return <AdminView initialTab="audit" onNavigateTab={setActiveTab} globalSearch={searchQuery} />;
      case 'integrations':
        return <AdminView initialTab="integration" onNavigateTab={setActiveTab} globalSearch={searchQuery} />;
      default:
        return <DashboardView dateFilter={dateFilter} onNavigateTab={(tab) => setActiveTab(tab)} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8F8F7] text-[#141619] font-sans relative">
      {/* 1. Persistent Matte Charcoal Sidebar (Responsive overlay on mobile) */}
      <Sidebar 
        activeTab={activeTab} 
        onSelectTab={setActiveTab} 
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* 2. Main Workspace Layout */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Sticky Header with Breadcrumbs, Search, Date & Profile */}
        <div className="relative">
          <Header
            activeTab={activeTab}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            dateFilter={dateFilter}
            onDateFilterChange={setDateFilter}
            onNavigateTab={setActiveTab}
            onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          />
        </div>

        {/* Scrollable Page Body with warm off-white surface */}
        <main className="flex-1 overflow-y-auto bg-[#F8F8F7]">
          {renderActiveModule()}
        </main>
      </div>
    </div>
  );
};
