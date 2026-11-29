import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

// Common UI Primitives
import { StatusBadge } from '../src/components/common/StatusBadge.js';
import { MetricCard } from '../src/components/common/MetricCard.js';
import { CalendarPicker } from '../src/components/common/CalendarPicker.js';
import { Modal } from '../src/components/common/Modal.js';

// Layout UI Components
import { Sidebar, NavItemKey } from '../src/components/layout/Sidebar.js';
import { Header } from '../src/components/layout/Header.js';

// Modal & Admin UI Components
import { UserModal } from '../src/components/modules/admin/UserModal.js';

// Dashboard & Corporate Components
import { DashboardView } from '../src/components/modules/dashboard/DashboardView.js';
import { MarutiLogo } from '../src/components/corporate/MarutiLogo.js';
import { MobileQuickBar } from '../src/components/corporate/MobileQuickBar.js';

test('UI Unit Testing: StatusBadge Component', async (t) => {
  await t.test('Olive Palette: Renders green/olive styling for healthy, active, paid & completed statuses', () => {
    const oliveStatuses = ['OK', 'Running', 'Paid', 'Released', 'Received', 'Active', 'Approved', 'Pass', 'Completed', 'Connected'];
    for (const status of oliveStatuses) {
      const html = renderToStaticMarkup(React.createElement(StatusBadge, { status }));
      assert.ok(html.includes('bg-[#EDF5ED]'), `Status '${status}' should use olive background #EDF5ED`);
      assert.ok(html.includes('text-[#2D5A27]'), `Status '${status}' should use olive text #2D5A27`);
      assert.ok(html.includes('border-[#D0E2CE]'), `Status '${status}' should use olive border #D0E2CE`);
      assert.ok(html.includes(status), `Badge should display status text '${status}'`);
    }
  });

  await t.test('Warm Amber / Ochre Palette: Renders amber styling for pending, maintenance, hold & reorder warnings', () => {
    const amberStatuses = ['Low Stock', 'Pending', 'Maintenance', 'Hold', 'Quarantined', 'Partially Paid', 'Configured'];
    for (const status of amberStatuses) {
      const html = renderToStaticMarkup(React.createElement(StatusBadge, { status }));
      assert.ok(html.includes('bg-[#FFF7E8]'), `Status '${status}' should use amber background #FFF7E8`);
      assert.ok(html.includes('text-[#8C5E14]'), `Status '${status}' should use amber text #8C5E14`);
      assert.ok(html.includes('border-[#F6E3B8]'), `Status '${status}' should use amber border #F6E3B8`);
      assert.ok(html.includes(status), `Badge should display status text '${status}'`);
    }
  });

  await t.test('Rust / Brick Red Palette: Renders rust styling for critical, overdue, rejected & failed statuses', () => {
    const rustStatuses = ['Breakdown', 'Overdue', 'Rejected', 'Inactive', 'Failed', 'Cancelled', 'Reorder', 'Not Configured', 'Disabled'];
    for (const status of rustStatuses) {
      const html = renderToStaticMarkup(React.createElement(StatusBadge, { status }));
      assert.ok(html.includes('bg-[#FDF0ED]'), `Status '${status}' should use rust background #FDF0ED`);
      assert.ok(html.includes('text-[#9E3624]'), `Status '${status}' should use rust text #9E3624`);
      assert.ok(html.includes('border-[#F4CCC4]'), `Status '${status}' should use rust border #F4CCC4`);
      assert.ok(html.includes(status), `Badge should display status text '${status}'`);
    }
  });

  await t.test('Steel / Slate Palette: Renders industrial slate styling for in-transit, in-progress & dispatches', () => {
    const steelStatuses = ['In Progress', 'Planned', 'In Transit', 'Dispatched', 'Packed', 'Confirmed', 'Quality Check'];
    for (const status of steelStatuses) {
      const html = renderToStaticMarkup(React.createElement(StatusBadge, { status }));
      assert.ok(html.includes('bg-[#F1F5F9]'), `Status '${status}' should use steel background #F1F5F9`);
      assert.ok(html.includes('text-[#334155]'), `Status '${status}' should use steel text #334155`);
      assert.ok(html.includes('border-[#CBD5E1]'), `Status '${status}' should use steel border #CBD5E1`);
      assert.ok(html.includes(status), `Badge should display status text '${status}'`);
    }
  });

  await t.test('Neutral Slate Palette: Renders neutral styling for idle, draft & fallback', () => {
    const neutralStatuses = ['Idle', 'Draft', 'Open', 'UnknownFallback'];
    for (const status of neutralStatuses) {
      const html = renderToStaticMarkup(React.createElement(StatusBadge, { status }));
      assert.ok(html.includes('bg-[#F4F4F5]'), `Status '${status}' should use neutral background #F4F4F5`);
      assert.ok(html.includes('text-[#52525B]'), `Status '${status}' should use neutral text #52525B`);
      assert.ok(html.includes('border-[#E4E4E7]'), `Status '${status}' should use neutral border #E4E4E7`);
    }
  });

  await t.test('Size variants apply proper typography and padding', () => {
    const smHtml = renderToStaticMarkup(React.createElement(StatusBadge, { status: 'Active', size: 'sm' }));
    assert.ok(smHtml.includes('px-2 py-0.5 text-[11px]'), 'Small badge should have px-2 py-0.5 text-[11px]');

    const mdHtml = renderToStaticMarkup(React.createElement(StatusBadge, { status: 'Active', size: 'md' }));
    assert.ok(mdHtml.includes('px-2.5 py-0.5 text-xs font-medium'), 'Medium badge should have px-2.5 py-0.5 text-xs font-medium');
  });

  await t.test('Status indicator dot renders conditionally with showDot prop', () => {
    const withoutDot = renderToStaticMarkup(React.createElement(StatusBadge, { status: 'Active', showDot: false }));
    assert.ok(!withoutDot.includes('w-1.5 h-1.5 rounded-full'), 'Without showDot should not render dot');

    const withDot = renderToStaticMarkup(React.createElement(StatusBadge, { status: 'Active', showDot: true }));
    assert.ok(withDot.includes('w-1.5 h-1.5 rounded-full bg-[#3B6D36]'), 'With showDot should render matching dot element');
  });
});

test('UI Unit Testing: MetricCard Component', async (t) => {
  await t.test('Renders title, primary numerical value, and industrial borders', () => {
    const html = renderToStaticMarkup(React.createElement(MetricCard, {
      title: 'Active Work Orders',
      value: '24'
    }));

    assert.ok(html.includes('Active Work Orders'), 'Should render card title');
    assert.ok(html.includes('24'), 'Should render card metric value');
    assert.ok(html.includes('border-[#E5E5E3]'), 'Should use industrial border token #E5E5E3');
    assert.ok(html.includes('bg-white'), 'Should use white surface background');
  });

  await t.test('Renders subtext and custom subtextColor when provided', () => {
    const html = renderToStaticMarkup(React.createElement(MetricCard, {
      title: 'Overall Plant OEE',
      value: '84.6%',
      subtext: '+3.2% vs last week',
      subtextColor: 'text-emerald-700'
    }));

    assert.ok(html.includes('Overall Plant OEE'), 'Should render title');
    assert.ok(html.includes('84.6%'), 'Should render value');
    assert.ok(html.includes('+3.2% vs last week'), 'Should render subtext');
    assert.ok(html.includes('text-emerald-700'), 'Should apply custom subtextColor');
  });
});

test('UI Unit Testing: CalendarPicker Component', async (t) => {
  await t.test('Renders formatted date range value and calendar icon', () => {
    const dateRange = '21 Apr 2025 – 27 Apr 2025';
    const html = renderToStaticMarkup(React.createElement(CalendarPicker, { value: dateRange }));

    assert.ok(html.includes(dateRange), 'Should render the date range text');
    assert.ok(html.includes('lucide-calendar'), 'Should render calendar SVG icon');
    assert.ok(html.includes('border-neutral-200'), 'Should render border class');
    assert.ok(html.includes('title="Open interactive calendar"'), 'Should render accessible title');
  });
});

test('UI Unit Testing: Modal Component', async (t) => {
  await t.test('Closed state renders null / empty string', () => {
    const html = renderToStaticMarkup(React.createElement(Modal, {
      isOpen: false,
      onClose: () => {},
      title: 'Hidden Dialog'
    }, React.createElement('span', null, 'Hidden Child')));

    assert.equal(html, '', 'Closed modal must render nothing (null)');
  });

  await t.test('Open state renders overlay, title, subtitle, close icon, and children', () => {
    const html = renderToStaticMarkup(React.createElement(Modal, {
      isOpen: true,
      onClose: () => {},
      title: 'Create Material Issue',
      subtitle: 'Issue raw materials to production floor hopper'
    }, React.createElement('div', { id: 'modal-form-test' }, 'Form Content Here')));

    assert.ok(html.includes('Create Material Issue'), 'Should render modal title');
    assert.ok(html.includes('Issue raw materials to production floor hopper'), 'Should render modal subtitle');
    assert.ok(html.includes('modal-form-test'), 'Should render child form element');
    assert.ok(html.includes('lucide-x'), 'Should render close button with X icon');
    assert.ok(html.includes('fixed inset-0'), 'Should render fixed full-screen overlay backdrop');
  });
});

test('UI Unit Testing: Sidebar Navigation Component', async (t) => {
  await t.test('Renders company branding and module categories', () => {
    const html = renderToStaticMarkup(React.createElement(Sidebar, {
      activeTab: 'dashboard',
      onSelectTab: () => {}
    }));

    assert.ok(html.includes('MARUTI POLYMERS'), 'Should render brand title');
    assert.ok(html.includes('ERP'), 'Should render system subtitle');
    assert.ok(html.includes('OPERATIONS'), 'Should render Operations category header');
    assert.ok(html.includes('COMMERCIAL'), 'Should render Commercial category header');
    assert.ok(html.includes('SYSTEM'), 'Should render System category header');
  });

  await t.test('Active tab receives prominent active styling #282D35', () => {
    const tabs: NavItemKey[] = ['dashboard', 'inventory', 'production', 'crm', 'invoicing', 'audit', 'users'];
    
    for (const tab of tabs) {
      const html = renderToStaticMarkup(React.createElement(Sidebar, {
        activeTab: tab,
        onSelectTab: () => {}
      }));

      assert.ok(html.includes('bg-[#282D35] text-white font-semibold'), `Active tab '${tab}' should receive active charcoal background #282D35`);
    }
  });

  await t.test('All 15 primary ERP navigation links are rendered', () => {
    const html = renderToStaticMarkup(React.createElement(Sidebar, {
      activeTab: 'dashboard',
      onSelectTab: () => {}
    }));

    const expectedLabels = [
      'Overview',
      'Inventory',
      'Production',
      'Machines &amp; OEE',
      'Quality Control',
      'Procurement',
      'Dispatch',
      'Sales &amp; CRM',
      'Invoicing &amp; Accounting',
      'Reports &amp; Analytics',
      'Masters',
      'Users &amp; Permissions',
      'Business Settings',
      'Audit Logs',
      'Integrations'
    ];

    for (const label of expectedLabels) {
      assert.ok(html.includes(label), `Sidebar must contain navigation item '${label}'`);
    }
  });

  await t.test('Mobile Responsive Drawer: Closed state hides offscreen on mobile', () => {
    const html = renderToStaticMarkup(React.createElement(Sidebar, {
      activeTab: 'inventory',
      onSelectTab: () => {},
      isMobileOpen: false
    }));

    assert.ok(html.includes('-translate-x-full md:translate-x-0'), 'Should apply off-screen translation on mobile');
    assert.ok(!html.includes('bg-black/60'), 'Should not render backdrop overlay when closed');
  });

  await t.test('Mobile Responsive Drawer: Open state slides in and renders backdrop blur overlay', () => {
    const html = renderToStaticMarkup(React.createElement(Sidebar, {
      activeTab: 'inventory',
      onSelectTab: () => {},
      isMobileOpen: true,
      onCloseMobile: () => {}
    }));

    assert.ok(html.includes('translate-x-0'), 'Should apply slide-in translation when open');
    assert.ok(html.includes('bg-black/60'), 'Should render dark backdrop overlay');
    assert.ok(html.includes('aria-label="Close menu"'), 'Should render accessible mobile close button');
  });
});

test('UI Unit Testing: Header Component', async (t) => {
  await t.test('Renders breadcrumbs corresponding to active tab', () => {
    const dashboardHeader = renderToStaticMarkup(React.createElement(Header, {
      activeTab: 'dashboard',
      searchQuery: '',
      onSearchChange: () => {}
    }));
    assert.ok(dashboardHeader.includes('Operations'), 'Dashboard breadcrumb should show category Operations');
    assert.ok(dashboardHeader.includes('Overview'), 'Dashboard breadcrumb should show Overview');

    const usersHeader = renderToStaticMarkup(React.createElement(Header, {
      activeTab: 'users',
      searchQuery: '',
      onSearchChange: () => {}
    }));
    assert.ok(usersHeader.includes('Administration'), 'Users breadcrumb should show category Administration');
    assert.ok(usersHeader.includes('Users &amp; Permissions'), 'Users breadcrumb should show Users & Permissions');

    const invoicingHeader = renderToStaticMarkup(React.createElement(Header, {
      activeTab: 'invoicing',
      searchQuery: '',
      onSearchChange: () => {}
    }));
    assert.ok(invoicingHeader.includes('Commercial'), 'Invoicing breadcrumb should show category Commercial');
    assert.ok(invoicingHeader.includes('Invoicing &amp; Accounting'), 'Invoicing breadcrumb should show Invoicing & Accounting');
  });

  await t.test('Renders search input with provided value and placeholder', () => {
    const html = renderToStaticMarkup(React.createElement(Header, {
      activeTab: 'inventory',
      searchQuery: 'PP Homo Granules',
      onSearchChange: () => {}
    }));

    assert.ok(html.includes('value="PP Homo Granules"'), 'Search input should display current search query');
    assert.ok(html.includes('placeholder="Search anything... (Ctrl+K)"'), 'Search input should have search placeholder');
  });

  await t.test('Renders factory location and user profile indicator', () => {
    const html = renderToStaticMarkup(React.createElement(Header, {
      activeTab: 'dashboard',
      searchQuery: '',
      onSearchChange: () => {}
    }));

    assert.ok(html.includes('Plant 1 - Shiroli'), 'Header should display plant location');
    assert.ok(html.includes('Krishnat Patil'), 'Header should display user identity');
    assert.ok(html.includes('Admin'), 'Header should display user role');
  });

  await t.test('Mobile Header: Renders hamburger menu toggle when onToggleMobileMenu is passed', () => {
    const html = renderToStaticMarkup(React.createElement(Header, {
      activeTab: 'dashboard',
      searchQuery: '',
      onSearchChange: () => {},
      onToggleMobileMenu: () => {}
    }));

    assert.ok(html.includes('aria-label="Toggle navigation menu"'), 'Should render accessible hamburger menu button');
    assert.ok(html.includes('md:hidden'), 'Hamburger button should be hidden on desktop');
  });

  await t.test('Mobile Header: Renders mobile search trigger and active filter pill', () => {
    const htmlWithQuery = renderToStaticMarkup(React.createElement(Header, {
      activeTab: 'inventory',
      searchQuery: 'PP Resin',
      onSearchChange: () => {},
      onToggleMobileMenu: () => {}
    }));

    assert.ok(htmlWithQuery.includes('aria-label="Search"'), 'Should render mobile search trigger icon button');
    assert.ok(htmlWithQuery.includes('"PP Resin"'), 'Should render active filter chip displaying current search');
    assert.ok(htmlWithQuery.includes('title="Clear filter"'), 'Should render clear button on mobile filter badge');
  });

  await t.test('Header Responsive Space Preservation: Date filter dropdown uses hidden sm:block', () => {
    const html = renderToStaticMarkup(React.createElement(Header, {
      activeTab: 'dashboard',
      searchQuery: '',
      onSearchChange: () => {}
    }));

    assert.ok(html.includes('hidden sm:block'), 'Date filter dropdown should be hidden on narrow screens to avoid crowding');
  });
});

test('UI Unit Testing: UserModal Component', async (t) => {
  const mockRoles = [
    { id: '1', name: 'System Administrator' },
    { id: '2', name: 'Production Supervisor' },
    { id: '3', name: 'Quality Inspector' },
    { id: '4', name: 'Storekeeper' },
    { id: '5', name: 'Sales' }
  ];

  await t.test('Closed UserModal renders nothing', () => {
    const html = renderToStaticMarkup(React.createElement(UserModal, {
      isOpen: false,
      onClose: () => {},
      onSuccess: () => {},
      availableRoles: mockRoles
    }));
    assert.equal(html, '', 'Closed modal must render nothing');
  });

  await t.test('Add User Mode: Renders creation form with all required industrial fields', () => {
    const html = renderToStaticMarkup(React.createElement(UserModal, {
      isOpen: true,
      onClose: () => {},
      onSuccess: () => {},
      availableRoles: mockRoles,
      userToEdit: null
    }));

    assert.ok(html.includes('Add New User'), 'Should display Add New User header title');
    assert.ok(html.includes('Full Name'), 'Should render Full Name label');
    assert.ok(html.includes('Email Address'), 'Should render Email Address label');
    assert.ok(html.includes('Username'), 'Should render Username label');
    assert.ok(html.includes('Phone Number'), 'Should render Phone Number label');
    assert.ok(html.includes('Department'), 'Should render Department dropdown label');
    assert.ok(html.includes('Role'), 'Should render Role dropdown label');
    assert.ok(html.includes('Status'), 'Should render Status label');
    assert.ok(html.includes('Create User'), 'Submit button should say Create User');

    // Check roles are populated
    for (const r of mockRoles) {
      assert.ok(html.includes(r.name), `Dropdown should contain role option '${r.name}'`);
    }

    // Check departments are populated
    const expectedDepts = ['Management', 'Production', 'Quality', 'Store', 'Finance', 'Sales', 'IT'];
    for (const d of expectedDepts) {
      assert.ok(html.includes(d), `Dropdown should contain department option '${d}'`);
    }
  });

  await t.test('Edit User Mode: Prepopulates user values and changes action label to Save Changes', () => {
    const userToEdit = {
      id: 'usr_001',
      username: 'vikram.kulkarni',
      email: 'vikram@marutipolymers.com',
      fullName: 'Vikram Kulkarni',
      role: 'Production Supervisor',
      department: 'Production',
      phone: '+91 98221 44550',
      isActive: true
    };

    const html = renderToStaticMarkup(React.createElement(UserModal, {
      isOpen: true,
      onClose: () => {},
      onSuccess: () => {},
      availableRoles: mockRoles,
      userToEdit: userToEdit
    }));

    assert.ok(html.includes('Edit User Details'), 'Header should display Edit User Details');
    assert.ok(html.includes('value="Vikram Kulkarni"'), 'Should prefill Full Name input');
    assert.ok(html.includes('value="vikram@marutipolymers.com"'), 'Should prefill Email input');
    assert.ok(html.includes('value="vikram.kulkarni"'), 'Should prefill Username input');
    assert.ok(html.includes('Save Changes'), 'Submit button should indicate Save Changes');
  });
});

test('UI Unit Testing: DashboardView Component', async (t) => {
  await t.test('Renders Welcome Back Mr. Krishnat personalized greeting', () => {
    const html = renderToStaticMarkup(React.createElement(DashboardView, {
      dateFilter: 'Last 7 Days',
      onNavigateTab: () => {}
    }));

    assert.ok(html.includes('Welcome Back Mr. Krishnat'), 'Dashboard must display Welcome Back Mr. Krishnat greeting');
    assert.ok(!html.includes('Good Morning, Krishnat!'), 'Should not contain old greeting');
    assert.ok(html.includes("Here&#x27;s what&#x27;s happening at Maruti Polymers today."), 'Should display subtitle');
  });

  await t.test('Renders factory shift and date filter badge', () => {
    const html = renderToStaticMarkup(React.createElement(DashboardView, {
      dateFilter: 'This Month',
      onNavigateTab: () => {}
    }));

    assert.ok(html.includes('Shift: General • This Month'), 'Dashboard should display active shift and date filter');
  });

  await t.test('Renders all 5 core operational metric cards with titles and status trends', () => {
    const html = renderToStaticMarkup(React.createElement(DashboardView, {
      dateFilter: 'Last 7 Days',
      onNavigateTab: () => {}
    }));

    assert.ok(html.includes('Open Sales Orders'), 'Should display Open Sales Orders metric');
    assert.ok(html.includes('Output (kg)'), 'Should display Output (kg) metric');
    assert.ok(html.includes('Raw Material Value'), 'Should display Raw Material Value metric');
    assert.ok(html.includes('Quality Holds'), 'Should display Quality Holds metric');
    assert.ok(html.includes('Dispatch Ready'), 'Should display Dispatch Ready metric');
  });

  await t.test('Renders production output section and chart header', () => {
    const html = renderToStaticMarkup(React.createElement(DashboardView, {
      dateFilter: 'Last 7 Days',
      onNavigateTab: () => {}
    }));

    assert.ok(html.includes('Production Output'), 'Should render Production Output section heading');
  });
});

test('UI Unit Testing: Corporate MarutiLogo & MobileQuickBar Components', async (t) => {
  await t.test('MarutiLogo: Renders company emblem, brand typography, and dark/light variants', () => {
    const darkHtml = renderToStaticMarkup(React.createElement(MarutiLogo, { variant: 'dark', size: 'md' }));
    assert.ok(darkHtml.includes('alt="Maruti Polymers — ISO 9001:2015 Certified"'), 'Should render official brand alt text');
    assert.ok(darkHtml.includes('maruti-logo-transparent.png'), 'Dark variant should use transparent emblem logo');

    const lightHtml = renderToStaticMarkup(React.createElement(MarutiLogo, { variant: 'light', size: 'md' }));
    assert.ok(lightHtml.includes('maruti-logo-darkbg.png'), 'Light variant should use contrast logo image');

    const iconOnlyHtml = renderToStaticMarkup(React.createElement(MarutiLogo, { iconOnly: true, size: 'sm' }));
    assert.ok(iconOnlyHtml.includes('maruti-emblem.png'), 'Icon-only mode should render compact emblem');
  });

  await t.test('MobileQuickBar: Renders direct telephone link and Request Quote action button', () => {
    const html = renderToStaticMarkup(
      React.createElement(MemoryRouter, { initialEntries: ['/'] },
        React.createElement(MobileQuickBar, { onRequestQuote: () => {} })
      )
    );

    assert.ok(html.includes('tel:'), 'Should render direct phone dialer URI link');
    assert.ok(html.includes('Call Now'), 'Should render Call Now label');
    assert.ok(html.includes('Request Quote'), 'Should render Request Quote action button');
    assert.ok(html.includes('Catalogue'), 'Should render Catalogue navigation link on root route');
  });
});
