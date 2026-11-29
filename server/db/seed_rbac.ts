import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

export function seedRbacAndUsers(db: any) {
  // 1. Ensure migrations / extra columns on users table
  try { db.exec("ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'Operations'"); } catch (e) {}
  try { db.exec("ALTER TABLE users ADD COLUMN avatar_color TEXT DEFAULT '#10243A'"); } catch (e) {}
  try { db.exec("ALTER TABLE users ADD COLUMN avatar_url TEXT"); } catch (e) {}
  try { db.exec("ALTER TABLE users ADD COLUMN last_login TEXT DEFAULT '15 Oct 2025, 10:24 AM'"); } catch (e) {}

  // 2. Ensure roles & role_permissions tables exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      is_system INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS role_permissions (
      id TEXT PRIMARY KEY,
      role_id TEXT NOT NULL,
      module TEXT NOT NULL,
      can_view INTEGER NOT NULL DEFAULT 0,
      can_create INTEGER NOT NULL DEFAULT 0,
      can_edit INTEGER NOT NULL DEFAULT 0,
      can_delete INTEGER NOT NULL DEFAULT 0,
      can_export INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
      UNIQUE(role_id, module)
    );
  `);

  const modules = [
    'Dashboard',
    'Inventory',
    'Production',
    'Sales & CRM',
    'Procurement',
    'Quality Control',
    'Dispatch',
    'Invoicing & Accounting',
    'Reports & Analytics',
    'Masters',
    'Administration'
  ];

  // 3. Seed Roles if empty
  const roleCount = db.prepare('SELECT COUNT(*) as count FROM roles').get().count;
  if (roleCount === 0) {
    const rolesData = [
      {
        id: 'ROLE-01',
        name: 'System Administrator',
        category: 'Full Access',
        description: 'Can access all modules and perform all actions.',
        is_system: 1,
        fullAccess: true
      },
      {
        id: 'ROLE-02',
        name: 'Owner',
        category: 'Full Access',
        description: 'Executive view, approvals, and financial governance across all plant departments.',
        is_system: 1,
        fullAccess: true
      },
      {
        id: 'ROLE-03',
        name: 'Sales Manager',
        category: 'Sales & CRM',
        description: 'Customer quotes, sales orders, CRM and dispatch tracking.',
        is_system: 0,
        allowed: ['Dashboard', 'Sales & CRM', 'Dispatch', 'Reports & Analytics', 'Invoicing & Accounting']
      },
      {
        id: 'ROLE-04',
        name: 'Purchase Manager',
        category: 'Procurement',
        description: 'Supplier records, purchase orders, material pricing, and vendor coordination.',
        is_system: 0,
        allowed: ['Dashboard', 'Procurement', 'Inventory', 'Reports & Analytics']
      },
      {
        id: 'ROLE-05',
        name: 'Storekeeper',
        category: 'Inventory & Dispatch',
        description: 'Raw material inventory, stock movements, and finished goods inventory.',
        is_system: 0,
        allowed: ['Dashboard', 'Inventory', 'Dispatch', 'Quality Control']
      },
      {
        id: 'ROLE-06',
        name: 'Production Supervisor',
        category: 'Production',
        description: 'Work orders, machine schedules, batch tracking and formulation BOMs.',
        is_system: 0,
        allowed: ['Dashboard', 'Production', 'Machines', 'Inventory', 'Quality Control']
      },
      {
        id: 'ROLE-07',
        name: 'Quality Inspector',
        category: 'Quality',
        description: 'Inward inspection, in-process quality holds, and batch release testing.',
        is_system: 0,
        allowed: ['Dashboard', 'Quality Control', 'Production', 'Inventory']
      },
      {
        id: 'ROLE-08',
        name: 'Accountant',
        category: 'Invoicing & Accounting',
        description: 'GST invoices, e-way bills, payments settlement, and financial reports.',
        is_system: 0,
        allowed: ['Dashboard', 'Invoicing & Accounting', 'Sales & CRM', 'Reports & Analytics']
      }
    ];

    const insertRole = db.prepare(`
      INSERT INTO roles (id, name, category, description, is_system)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertPerm = db.prepare(`
      INSERT INTO role_permissions (id, role_id, module, can_view, can_create, can_edit, can_delete, can_export)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const r of rolesData) {
      insertRole.run(r.id, r.name, r.category, r.description, r.is_system);

      modules.forEach((mod, idx) => {
        const permId = `PERM-${r.id}-${idx + 1}`;
        const hasAccess = r.fullAccess || (r.allowed && r.allowed.includes(mod));
        insertPerm.run(
          permId,
          r.id,
          mod,
          hasAccess ? 1 : 0,
          hasAccess ? 1 : 0,
          hasAccess ? 1 : 0,
          r.fullAccess ? 1 : 0,
          hasAccess ? 1 : 0
        );
      });
    }
  }

  // 4. Seed or Update Verified Users Matching UI Reference Image
  const defaultPasswordHash = bcrypt.hashSync('Maruti@2025', 10);
  const targetUsers = [
    {
      id: 'USR-01',
      username: 'krishnat.patil',
      email: 'krishnat@marutipolymers.in',
      full_name: 'Krishnat Patil',
      role: 'System Administrator',
      department: 'IT',
      phone: '+91 98765 43210',
      avatar_color: '#10243A',
      is_active: 1,
      last_login: '15 Oct 2025, 10:24 AM'
    },
    {
      id: 'USR-02',
      username: 'priya.patil',
      email: 'priya@marutipolymers.in',
      full_name: 'Priya Patil',
      role: 'Sales Manager',
      department: 'Sales',
      phone: '+91 98220 22334',
      avatar_color: '#2563EB',
      is_active: 1,
      last_login: '14 Oct 2025, 04:32 PM'
    },
    {
      id: 'USR-03',
      username: 'rohit.deshmukh',
      email: 'rohit@marutipolymers.in',
      full_name: 'Rohit Deshmukh',
      role: 'Production Supervisor',
      department: 'Production',
      phone: '+91 98220 33445',
      avatar_color: '#EA580C',
      is_active: 1,
      last_login: '14 Oct 2025, 11:18 AM'
    },
    {
      id: 'USR-04',
      username: 'sneha.kulkarni',
      email: 'sneha@marutipolymers.in',
      full_name: 'Sneha Kulkarni',
      role: 'Quality Inspector',
      department: 'Quality',
      phone: '+91 98220 44556',
      avatar_color: '#16A34A',
      is_active: 1,
      last_login: '13 Oct 2025, 03:45 PM'
    },
    {
      id: 'USR-05',
      username: 'vivek.jadhav',
      email: 'vivek@marutipolymers.in',
      full_name: 'Vivek Jadhav',
      role: 'Storekeeper',
      department: 'Store',
      phone: '+91 98220 55667',
      avatar_color: '#0891B2',
      is_active: 1,
      last_login: '13 Oct 2025, 12:20 PM'
    },
    {
      id: 'USR-06',
      username: 'neha.shah',
      email: 'neha@marutipolymers.in',
      full_name: 'Neha Shah',
      role: 'Accountant',
      department: 'Finance',
      phone: '+91 98220 66778',
      avatar_color: '#9333EA',
      is_active: 0,
      last_login: '10 Oct 2025, 09:12 AM'
    },
    {
      id: 'USR-07',
      username: 'sagar.bhosale',
      email: 'sagar@marutipolymers.in',
      full_name: 'Sagar Bhosale',
      role: 'Purchase Manager',
      department: 'Purchase',
      phone: '+91 98220 77889',
      avatar_color: '#4F46E5',
      is_active: 1,
      last_login: '12 Oct 2025, 05:37 PM'
    },
    {
      id: 'USR-08',
      username: 'pooja.sawant',
      email: 'pooja@marutipolymers.in',
      full_name: 'Pooja Sawant',
      role: 'Sales Executive',
      department: 'Sales',
      phone: '+91 98220 88990',
      avatar_color: '#0F172A',
      is_active: 1,
      last_login: '12 Oct 2025, 02:18 PM'
    }
  ];

  const upsertUser = db.prepare(`
    INSERT INTO users (id, username, email, password_hash, full_name, role, department, phone, avatar_color, is_active, last_login)
    VALUES (@id, @username, @email, @password_hash, @full_name, @role, @department, @phone, @avatar_color, @is_active, @last_login)
    ON CONFLICT(id) DO UPDATE SET
      username = excluded.username,
      email = excluded.email,
      full_name = excluded.full_name,
      role = excluded.role,
      department = excluded.department,
      phone = excluded.phone,
      avatar_color = excluded.avatar_color,
      is_active = excluded.is_active,
      last_login = excluded.last_login
  `);

  for (const u of targetUsers) {
    try {
      upsertUser.run({
        ...u,
        password_hash: defaultPasswordHash
      });
    } catch (err) {
      // In case username conflict from previous seed
      try {
        db.prepare('UPDATE users SET full_name = ?, role = ?, department = ?, phone = ?, avatar_color = ?, is_active = ?, last_login = ? WHERE email = ?')
          .run(u.full_name, u.role, u.department, u.phone, u.avatar_color, u.is_active, u.last_login, u.email);
      } catch (e) {}
    }
  }
}
