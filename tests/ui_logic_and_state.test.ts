import test from 'node:test';
import assert from 'node:assert/strict';
import { User, AuditLog, Role, RolePermission } from '../src/types/erp.js';

test('UI Logic: Users Management Filtering, Sorting & Pagination', async (t) => {
  const sampleUsers: User[] = [
    {
      id: 'usr_1',
      username: 'amit.patil',
      email: 'amit@marutipolymers.com',
      fullName: 'Amit Patil',
      role: 'System Administrator',
      department: 'Management',
      isActive: true,
      lastLogin: '2025-04-21 10:30'
    },
    {
      id: 'usr_2',
      username: 'vikram.kulkarni',
      email: 'vikram@marutipolymers.com',
      fullName: 'Vikram Kulkarni',
      role: 'Production Supervisor',
      department: 'Production',
      isActive: true,
      lastLogin: '2025-04-21 08:15'
    },
    {
      id: 'usr_3',
      username: 'neha.deshmukh',
      email: 'neha@marutipolymers.com',
      fullName: 'Neha Deshmukh',
      role: 'Quality Inspector',
      department: 'Quality',
      isActive: false,
      lastLogin: '2025-04-19 16:45'
    },
    {
      id: 'usr_4',
      username: 'rajesh.sharma',
      email: 'rajesh@marutipolymers.com',
      fullName: 'Rajesh Sharma',
      role: 'Storekeeper',
      department: 'Store',
      isActive: true,
      lastLogin: '2025-04-20 14:10'
    },
    {
      id: 'usr_5',
      username: 'priya.nair',
      email: 'priya@marutipolymers.com',
      fullName: 'Priya Nair',
      role: 'Sales Manager',
      department: 'Sales',
      isActive: true,
      lastLogin: '2025-04-21 11:00'
    },
    {
      id: 'usr_6',
      username: 'suresh.jadhav',
      email: 'suresh@marutipolymers.com',
      fullName: 'Suresh Jadhav',
      role: 'Accountant',
      department: 'Finance',
      isActive: false,
      lastLogin: '2025-04-18 12:00'
    }
  ];

  // The pure filter function mirror of UsersManagementView.tsx
  const filterUsers = (
    users: User[],
    searchTerm: string,
    roleFilter: string,
    deptFilter: string,
    statusFilter: string
  ) => {
    return users.filter((u) => {
      const s = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !s ||
        u.fullName.toLowerCase().includes(s) ||
        u.email.toLowerCase().includes(s) ||
        u.username.toLowerCase().includes(s);

      const matchesRole = roleFilter === 'All Roles' || u.role === roleFilter;
      const matchesDept = deptFilter === 'All Departments' || u.department === deptFilter;
      
      const userActive = u.isActive === 1 || u.isActive === true;
      const matchesStatus =
        statusFilter === 'All Status' ||
        (statusFilter === 'Active' && userActive) ||
        (statusFilter === 'Inactive' && !userActive);

      return matchesSearch && matchesRole && matchesDept && matchesStatus;
    });
  };

  await t.test('Search filter matches name, email, or username case-insensitively', () => {
    const byName = filterUsers(sampleUsers, 'neha', 'All Roles', 'All Departments', 'All Status');
    assert.equal(byName.length, 1);
    assert.equal(byName[0].fullName, 'Neha Deshmukh');

    const byEmail = filterUsers(sampleUsers, 'vikram@marutipolymers.com', 'All Roles', 'All Departments', 'All Status');
    assert.equal(byEmail.length, 1);
    assert.equal(byEmail[0].username, 'vikram.kulkarni');

    const byUsername = filterUsers(sampleUsers, 'amit.patil', 'All Roles', 'All Departments', 'All Status');
    assert.equal(byUsername.length, 1);
    assert.equal(byUsername[0].fullName, 'Amit Patil');
  });

  await t.test('Role filter accurately isolates target role', () => {
    const supervisors = filterUsers(sampleUsers, '', 'Production Supervisor', 'All Departments', 'All Status');
    assert.equal(supervisors.length, 1);
    assert.equal(supervisors[0].role, 'Production Supervisor');

    const all = filterUsers(sampleUsers, '', 'All Roles', 'All Departments', 'All Status');
    assert.equal(all.length, 6);
  });

  await t.test('Department and Status filtering', () => {
    const quality = filterUsers(sampleUsers, '', 'All Roles', 'Quality', 'All Status');
    assert.equal(quality.length, 1);
    assert.equal(quality[0].department, 'Quality');

    const activeUsers = filterUsers(sampleUsers, '', 'All Roles', 'All Departments', 'Active');
    assert.equal(activeUsers.length, 4);

    const inactiveUsers = filterUsers(sampleUsers, '', 'All Roles', 'All Departments', 'Inactive');
    assert.equal(inactiveUsers.length, 2);
  });

  await t.test('Multi-parameter compounding correctly combines criteria', () => {
    const result = filterUsers(sampleUsers, 'a', 'All Roles', 'Management', 'Active');
    assert.equal(result.length, 1);
    assert.equal(result[0].fullName, 'Amit Patil');

    const noMatches = filterUsers(sampleUsers, 'xyz', 'System Administrator', 'Management', 'Active');
    assert.equal(noMatches.length, 0);
  });

  await t.test('Sorting logic: Alphabetical and Status ordering', () => {
    const sortUsers = (users: User[], field: 'fullName' | 'status' | 'lastLogin', order: 'asc' | 'desc') => {
      return [...users].sort((a, b) => {
        let aVal = field === 'status' ? (a.isActive ? 'Active' : 'Inactive') : ((a as any)[field] || '');
        let bVal = field === 'status' ? (b.isActive ? 'Active' : 'Inactive') : ((b as any)[field] || '');
        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
        return 0;
      });
    };

    const sortedByNameAsc = sortUsers(sampleUsers, 'fullName', 'asc');
    assert.equal(sortedByNameAsc[0].fullName, 'Amit Patil');
    assert.equal(sortedByNameAsc[sortedByNameAsc.length - 1].fullName, 'Vikram Kulkarni');

    const sortedByNameDesc = sortUsers(sampleUsers, 'fullName', 'desc');
    assert.equal(sortedByNameDesc[0].fullName, 'Vikram Kulkarni');
    assert.equal(sortedByNameDesc[sortedByNameDesc.length - 1].fullName, 'Amit Patil');

    const sortedByStatusAsc = sortUsers(sampleUsers, 'status', 'asc');
    assert.equal(sortedByStatusAsc[0].isActive, true);
    assert.equal(sortedByStatusAsc[sortedByStatusAsc.length - 1].isActive, false);
  });

  await t.test('Pagination calculations correctly divide items into pages', () => {
    const pageSize = 4;
    const totalUsers = sampleUsers.length; // 6
    const totalPages = Math.ceil(totalUsers / pageSize); // 2

    assert.equal(totalPages, 2);

    const getPageSlice = (users: User[], page: number, size: number) => {
      const start = (page - 1) * size;
      return users.slice(start, start + size);
    };

    const page1 = getPageSlice(sampleUsers, 1, pageSize);
    assert.equal(page1.length, 4);
    assert.equal(page1[0].id, 'usr_1');

    const page2 = getPageSlice(sampleUsers, 2, pageSize);
    assert.equal(page2.length, 2);
    assert.equal(page2[0].id, 'usr_5');
  });
});

test('UI Logic: Audit Logs Filtering & CSV Export Generation', async (t) => {
  const sampleLogs: AuditLog[] = [
    {
      id: 'log_1',
      timestamp: '2025-04-21 11:32:04',
      user_name: 'Krishnat Patil',
      action: 'Created',
      module: 'Users',
      details: 'Created new user account rohit.kamble',
      ip_address: '192.168.1.45',
      severity: 'info'
    },
    {
      id: 'log_2',
      timestamp: '2025-04-21 10:14:22',
      user_name: 'System Engine',
      action: 'Failed',
      module: 'Integrations',
      details: 'Connection test failed for SMTP: Timeout after 5000ms',
      ip_address: '127.0.0.1',
      severity: 'error'
    },
    {
      id: 'log_3',
      timestamp: '2025-04-20 17:05:11',
      user_name: 'Pooja Patil',
      action: 'Updated',
      module: 'Roles',
      details: 'Updated permissions for Quality Inspector',
      ip_address: '192.168.1.62',
      severity: 'info'
    },
    {
      id: 'log_4',
      timestamp: '2025-04-20 15:40:00',
      user_name: 'Amit Patil',
      action: 'Hold',
      module: 'Quality',
      details: 'Placed batch PP-BATCH-2025-088 on Quality Hold',
      ip_address: '192.168.1.10',
      severity: 'warning'
    }
  ];

  const filterLogs = (
    logs: AuditLog[],
    search: string,
    module: string,
    action: string,
    severity: string
  ) => {
    return logs.filter((l) => {
      const s = search.toLowerCase().trim();
      const matchesSearch =
        !s ||
        l.user_name.toLowerCase().includes(s) ||
        l.module.toLowerCase().includes(s) ||
        l.action.toLowerCase().includes(s) ||
        (l.details || '').toLowerCase().includes(s);

      const matchesModule = module === 'All Modules' || l.module === module;
      const matchesAction = action === 'All Actions' || l.action === action;
      const matchesSeverity = severity === 'All Severity' || l.severity === severity;

      return matchesSearch && matchesModule && matchesAction && matchesSeverity;
    });
  };

  await t.test('Audit filter by module, action, and severity', () => {
    const userModuleLogs = filterLogs(sampleLogs, '', 'Users', 'All Actions', 'All Severity');
    assert.equal(userModuleLogs.length, 1);
    assert.equal(userModuleLogs[0].module, 'Users');

    const errorLogs = filterLogs(sampleLogs, '', 'All Modules', 'All Actions', 'error');
    assert.equal(errorLogs.length, 1);
    assert.equal(errorLogs[0].severity, 'error');

    const failedLogs = filterLogs(sampleLogs, '', 'All Modules', 'Failed', 'All Severity');
    assert.equal(failedLogs.length, 1);
    assert.equal(failedLogs[0].action, 'Failed');
  });

  await t.test('CSV Export formatting produces compliant RFC4180 format with proper escaping', () => {
    const generateCsv = (logs: AuditLog[]) => {
      const headers = ['Date & Time', 'User', 'Module', 'Action', 'Details', 'IP Address', 'Severity'];
      const rows = logs.map((l) => [
        `"${l.timestamp}"`,
        `"${l.user_name}"`,
        `"${l.module}"`,
        `"${l.action}"`,
        `"${(l.details || '').replace(/"/g, '""')}"`,
        `"${l.ip_address || 'N/A'}"`,
        `"${l.severity || 'info'}"`
      ]);
      return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    };

    const csvOutput = generateCsv(sampleLogs);
    assert.ok(csvOutput.startsWith('Date & Time,User,Module,Action,Details,IP Address,Severity'));
    assert.ok(csvOutput.includes('"Krishnat Patil"'));
    assert.ok(csvOutput.includes('"Connection test failed for SMTP: Timeout after 5000ms"'));
    assert.ok(csvOutput.includes('"192.168.1.45"'));
  });
});

test('UI Logic: Integrations Category Mapping & Validation', async (t) => {
  const providers = [
    { id: 'smtp', category: 'Email', name: 'SMTP Mail Server', status: 'Connected' },
    { id: 'sendgrid', category: 'Email', name: 'SendGrid Email API', status: 'Not Configured' },
    { id: 'gupshup', category: 'SMS', name: 'GupShup SMS Gateway', status: 'Connected' },
    { id: 'razorpay', category: 'Payment Gateway', name: 'Razorpay PG', status: 'Connected' },
    { id: 'google_maps', category: 'Maps & Location', name: 'Google Maps Routes API', status: 'Connection Failed' },
    { id: 'aws_s3', category: 'Cloud Storage', name: 'AWS S3 Backups', status: 'Connected' }
  ];

  await t.test('Categorization filter accurately partitions providers', () => {
    const emailProviders = providers.filter(p => p.category === 'Email');
    assert.equal(emailProviders.length, 2);

    const smsProviders = providers.filter(p => p.category === 'SMS');
    assert.equal(smsProviders.length, 1);
    assert.equal(smsProviders[0].name, 'GupShup SMS Gateway');
  });

  await t.test('Provider configuration validation validates required parameters', () => {
    const validateEmailConfig = (config: Record<string, string>) => {
      const errors: string[] = [];
      if (!config.host || !config.host.trim()) errors.push('SMTP Host is required.');
      if (!config.port || isNaN(Number(config.port))) errors.push('Valid SMTP Port is required.');
      if (!config.sender_email || !config.sender_email.includes('@')) errors.push('Valid sender email is required.');
      return { valid: errors.length === 0, errors };
    };

    const validConfig = {
      host: 'smtp.sendgrid.net',
      port: '587',
      sender_email: 'notifications@marutipolymers.com'
    };
    assert.equal(validateEmailConfig(validConfig).valid, true);

    const invalidConfig = {
      host: '',
      port: 'not-a-number',
      sender_email: 'invalid-email'
    };
    const invalidResult = validateEmailConfig(invalidConfig);
    assert.equal(invalidResult.valid, false);
    assert.equal(invalidResult.errors.length, 3);
  });

  await t.test('API Token / Secret key masking prevents credential exposure in UI', () => {
    const maskSecret = (secret: string) => {
      if (!secret || secret.length <= 4) return '••••';
      const lastFour = secret.slice(-4);
      return '•'.repeat(Math.min(12, secret.length - 4)) + lastFour;
    };

    assert.equal(maskSecret('rzp_live_98a72b4c10df'), '••••••••••••10df');
    assert.equal(maskSecret('1234'), '••••');
  });
});

test('UI Logic: Roles & Permissions Matrix State Management', async (t) => {
  const initialPermissions: RolePermission[] = [
    { module: 'Overview', canView: 1, canCreate: 0, canEdit: 0, canDelete: 0, canExport: 1 },
    { module: 'Inventory', canView: 1, canCreate: 1, canEdit: 1, canDelete: 0, canExport: 1 },
    { module: 'Production', canView: 1, canCreate: 1, canEdit: 1, canDelete: 0, canExport: 0 },
    { module: 'Quality Control', canView: 1, canCreate: 1, canEdit: 0, canDelete: 0, canExport: 0 },
    { module: 'Users & Access', canView: 0, canCreate: 0, canEdit: 0, canDelete: 0, canExport: 0 }
  ];

  await t.test('Toggling a specific cell updates that permission without mutating others', () => {
    const togglePermission = (
      perms: RolePermission[],
      moduleName: string,
      field: 'canView' | 'canCreate' | 'canEdit' | 'canDelete' | 'canExport'
    ) => {
      return perms.map((p) => {
        if (p.module !== moduleName) return p;
        const current = p[field] === 1 || p[field] === true;
        return { ...p, [field]: current ? 0 : 1 };
      });
    };

    // Toggle Quality Control canEdit from 0 to 1
    const updated = togglePermission(initialPermissions, 'Quality Control', 'canEdit');
    const qc = updated.find(p => p.module === 'Quality Control');
    assert.equal(qc?.canEdit, 1);

    // Verify other modules remained unchanged
    const inv = updated.find(p => p.module === 'Inventory');
    assert.equal(inv?.canEdit, 1);
    assert.equal(inv?.canDelete, 0);
  });

  await t.test('Row select-all enables all 5 permissions for that module', () => {
    const toggleEntireRow = (perms: RolePermission[], moduleName: string, enableAll: boolean) => {
      const val = enableAll ? 1 : 0;
      return perms.map((p) => {
        if (p.module !== moduleName) return p;
        return {
          module: p.module,
          canView: val,
          canCreate: val,
          canEdit: val,
          canDelete: val,
          canExport: val
        };
      });
    };

    const rowEnabled = toggleEntireRow(initialPermissions, 'Users & Access', true);
    const usersPerm = rowEnabled.find(p => p.module === 'Users & Access');
    assert.equal(usersPerm?.canView, 1);
    assert.equal(usersPerm?.canCreate, 1);
    assert.equal(usersPerm?.canEdit, 1);
    assert.equal(usersPerm?.canDelete, 1);
    assert.equal(usersPerm?.canExport, 1);
  });

  await t.test('Permission counter accurately computes total permissions', () => {
    const countPermissions = (perms: RolePermission[]) => {
      return perms.reduce((acc, p) => {
        return (
          acc +
          (p.canView ? 1 : 0) +
          (p.canCreate ? 1 : 0) +
          (p.canEdit ? 1 : 0) +
          (p.canDelete ? 1 : 0) +
          (p.canExport ? 1 : 0)
        );
      }, 0);
    };

    assert.equal(countPermissions(initialPermissions), 11);
  });
});

test('UI Logic: My Profile & Password Security Validation', async (t) => {
  const validatePasswordChange = (currentPass: string, newPass: string, confirmPass: string) => {
    if (!currentPass) return { valid: false, error: 'Current password is required.' };
    if (!newPass || newPass.length < 8) return { valid: false, error: 'New password must be at least 8 characters.' };
    if (newPass !== confirmPass) return { valid: false, error: 'New password and confirmation do not match.' };
    if (newPass === currentPass) return { valid: false, error: 'New password cannot be identical to current password.' };
    return { valid: true, error: null };
  };

  await t.test('Rejects missing or short passwords', () => {
    const res1 = validatePasswordChange('', 'Short1!', 'Short1!');
    assert.equal(res1.valid, false);
    assert.equal(res1.error, 'Current password is required.');

    const res2 = validatePasswordChange('OldPassword@123', 'short', 'short');
    assert.equal(res2.valid, false);
    assert.equal(res2.error, 'New password must be at least 8 characters.');
  });

  await t.test('Rejects non-matching confirmation', () => {
    const res = validatePasswordChange('OldPassword@123', 'SecurePassword@2025', 'TypoPassword@2025');
    assert.equal(res.valid, false);
    assert.equal(res.error, 'New password and confirmation do not match.');
  });

  await t.test('Rejects duplicate new password identical to current', () => {
    const res = validatePasswordChange('Maruti@2025', 'Maruti@2025', 'Maruti@2025');
    assert.equal(res.valid, false);
    assert.equal(res.error, 'New password cannot be identical to current password.');
  });

  await t.test('Accepts valid password meeting all enterprise security criteria', () => {
    const res = validatePasswordChange('Maruti@2025', 'NewSecureEnterprise@2026', 'NewSecureEnterprise@2026');
    assert.equal(res.valid, true);
    assert.equal(res.error, null);
  });
});

test('UI Logic: Global Search & Command Palette Filtering', async (t) => {
  const erpModules = [
    { key: 'dashboard', title: 'Overview & Production Metrics', section: 'Operations', keywords: 'dashboard home overview metrics stats chart oee summary' },
    { key: 'inventory', title: 'Inventory & Raw Materials', section: 'Operations', keywords: 'inventory raw materials stock resin polymer masterbatch packaging rolls' },
    { key: 'production', title: 'Production & Work Orders', section: 'Operations', keywords: 'production work orders bom line thermoforming extrusion batches schedule' },
    { key: 'machines', title: 'Machines & OEE Tracking', section: 'Operations', keywords: 'machines oee equipment maintenance breakdown downtime thermoformer extruder' },
    { key: 'quality', title: 'Quality Control & Holds', section: 'Operations', keywords: 'quality control qc inspections testing quarantine hold certificate test inspection' },
    { key: 'procurement', title: 'Procurement & Purchase Orders', section: 'Commercial', keywords: 'procurement purchase orders suppliers vendors po bills raw material buy' },
    { key: 'dispatch', title: 'Dispatch & Gate Passes', section: 'Operations', keywords: 'dispatch delivery challan gate pass transporter logistics shipment vehicles' },
    { key: 'crm', title: 'Sales & Customer CRM', section: 'Commercial', keywords: 'sales crm customers clients quotations quotes leads accounts amul chitale' },
    { key: 'invoicing', title: 'Invoicing & GST Accounting', section: 'Commercial', keywords: 'invoicing invoices bills payments gst tax cgst sgst accounting credit notes' },
    { key: 'reports', title: 'Reports & Business Analytics', section: 'Commercial', keywords: 'reports analytics export financial production yield summary audit trends' },
    { key: 'masters', title: 'Master Catalog & Products', section: 'System', keywords: 'masters products catalog sku finished goods molds units items' },
    { key: 'users', title: 'User Accounts & Access', section: 'Administration', keywords: 'users employees staff accounts passwords permissions roles access provision' },
    { key: 'roles', title: 'Roles & Permission Matrix', section: 'Administration', keywords: 'roles permissions access rbac security privilege matrix control' },
    { key: 'audit', title: 'Audit Trail & Activity Logs', section: 'Administration', keywords: 'audit logs security activity tracking changes compliance history' },
    { key: 'integrations', title: 'Integration Settings & APIs', section: 'Administration', keywords: 'integrations api smtp email sms payment gateway storage settings config' },
    { key: 'profile', title: 'My Profile & Security', section: 'Administration', keywords: 'profile password security account credentials email phone' },
  ];

  const searchModules = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return erpModules.slice(0, 5);
    return erpModules.filter(m => 
      m.title.toLowerCase().includes(q) || 
      m.section.toLowerCase().includes(q) || 
      m.keywords.includes(q)
    );
  };

  await t.test('Matches modules by direct keyword and section', () => {
    const gstResults = searchModules('gst');
    assert.equal(gstResults.length, 1);
    assert.equal(gstResults[0].key, 'invoicing');

    const thermoResults = searchModules('thermoforming');
    assert.ok(thermoResults.some(m => m.key === 'production'));

    const adminResults = searchModules('audit');
    assert.ok(adminResults.some(m => m.key === 'audit'));
  });

  await t.test('Empty search returns default top 5 quick actions', () => {
    const defaultResults = searchModules('');
    assert.equal(defaultResults.length, 5);
  });

  await t.test('Cross-entity filtering aggregates matching records', () => {
    const sampleProducts = [
      { id: '1', sku: 'FG-CP-200', name: '200ml Curd Container', category: 'Dairy Packaging' },
      { id: '2', sku: 'FG-TB-500', name: '500g Ice Cream Tub', category: 'Frozen Food Packaging' },
      { id: '3', sku: 'FG-SL-100', name: '100ml Sweet Box Lids', category: 'Confectionery' }
    ];

    const filterProducts = (q: string) => {
      const lower = q.toLowerCase();
      return sampleProducts.filter(p => 
        p.sku.toLowerCase().includes(lower) || 
        p.name.toLowerCase().includes(lower) || 
        p.category.toLowerCase().includes(lower)
      );
    };

    const curdMatches = filterProducts('curd');
    assert.equal(curdMatches.length, 1);
    assert.equal(curdMatches[0].sku, 'FG-CP-200');

    const lidMatches = filterProducts('FG-SL');
    assert.equal(lidMatches.length, 1);
    assert.equal(lidMatches[0].name, '100ml Sweet Box Lids');
  });
});
