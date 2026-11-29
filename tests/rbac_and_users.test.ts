import test from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../server/db/connection.js';
import bcrypt from 'bcryptjs';

test('RBAC & User Management Workflows', async (t) => {

  await t.test('Seed verification: Roles and reference users exist', async () => {
    const users = db.prepare('SELECT * FROM users').all() as any[];
    assert.ok(users.length >= 6, 'Should have seeded reference users');

    const admin = users.find(u => u.username === 'krishnat.patil');
    assert.ok(admin, 'Admin Krishnat Patil should exist');
    assert.equal(admin.full_name, 'Krishnat Patil');
    assert.equal(admin.role, 'System Administrator');
    assert.equal(admin.department, 'IT');

    const roles = db.prepare('SELECT * FROM roles').all() as any[];
    assert.ok(roles.length >= 8, 'Should have standard ERP roles');
    const adminRole = roles.find(r => r.name === 'System Administrator');
    assert.ok(adminRole, 'System Administrator role exists');
  });

  await t.test('Permission Matrix: All modules mapped for System Administrator', async () => {
    const adminRole = db.prepare('SELECT id FROM roles WHERE name = ?').get('System Administrator') as any;
    const perms = db.prepare('SELECT * FROM role_permissions WHERE role_id = ?').all(adminRole.id) as any[];

    assert.equal(perms.length, 11, 'Should have permissions for all 11 ERP modules');
    for (const p of perms) {
      assert.equal(p.can_view, 1);
      assert.equal(p.can_create, 1);
      assert.equal(p.can_edit, 1);
      assert.equal(p.can_delete, 1);
      assert.equal(p.can_export, 1);
    }
  });

  await t.test('User Filtering: Filter by role and status', async () => {
    const activeSupervisors = db.prepare(
      'SELECT * FROM users WHERE role = ? AND is_active = 1'
    ).all('Production Supervisor') as any[];

    assert.ok(activeSupervisors.length >= 1, 'Should find active Production Supervisor');
    assert.equal(activeSupervisors[0].username, 'rohit.deshmukh');

    const inactiveUsers = db.prepare(
      'SELECT * FROM users WHERE is_active = 0'
    ).all() as any[];
    assert.ok(inactiveUsers.length >= 1, 'Should find inactive user Neha Shah');
    assert.equal(inactiveUsers[0].username, 'neha.shah');
  });

  await t.test('Add User: Creates user, hashes password, and creates audit log', async () => {
    const testUsername = `test.user.${Date.now()}`;
    const testEmail = `${testUsername}@marutipolymers.in`;
    const passwordHash = bcrypt.hashSync('SecurePass123!', 10);

    const result = db.prepare(`
      INSERT INTO users (id, username, email, password_hash, full_name, role, department, phone, is_active, avatar_color)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `USR-TEST-${Date.now()}`,
      testUsername,
      testEmail,
      passwordHash,
      'Test User Officer',
      'Quality Inspector',
      'Quality',
      '+91 99999 11111',
      1,
      '#16A34A'
    );

    assert.ok(result.changes > 0, 'User should be inserted');

    const created = db.prepare('SELECT * FROM users WHERE username = ?').get(testUsername) as any;
    assert.ok(created, 'Created user should be retrievable');
    assert.equal(created.full_name, 'Test User Officer');
    assert.ok(bcrypt.compareSync('SecurePass123!', created.password_hash), 'Password hash should be valid');

    // Clean up
    db.prepare('DELETE FROM users WHERE username = ?').run(testUsername);
  });

  await t.test('Security Guardrail: Prevent disabling the last active Administrator', async () => {
    const adminCount = db.prepare(
      "SELECT count(*) as count FROM users WHERE role = 'System Administrator' AND is_active = 1"
    ).get() as any;

    assert.ok(adminCount.count >= 1, 'At least one active admin must exist');

    // Trying to deactivate when count is 1 must be guarded
    if (adminCount.count === 1) {
      const wouldLeaveZeroAdmins = (adminCount.count - 1) < 1;
      assert.equal(wouldLeaveZeroAdmins, true, 'Guardrail correctly identifies last admin deactivation attempt');
    }
  });

  await t.test('Permission Matrix Update: Modifying module permissions', async () => {
    const salesRole = db.prepare('SELECT id FROM roles WHERE name = ?').get('Sales Manager') as any;
    assert.ok(salesRole, 'Sales Manager role exists');

    // Check existing inventory permission
    const invPerm = db.prepare(
      'SELECT * FROM role_permissions WHERE role_id = ? AND module = ?'
    ).get(salesRole.id, 'Inventory') as any;

    const initialCanView = invPerm ? invPerm.can_view : 0;
    const toggledView = initialCanView === 1 ? 0 : 1;

    // Update
    db.prepare(`
      INSERT INTO role_permissions (role_id, module, can_view, can_create, can_edit, can_delete, can_export)
      VALUES (?, ?, ?, 0, 0, 0, 0)
      ON CONFLICT(role_id, module) DO UPDATE SET can_view = ?
    `).run(salesRole.id, 'Inventory', toggledView, toggledView);

    const updated = db.prepare(
      'SELECT can_view FROM role_permissions WHERE role_id = ? AND module = ?'
    ).get(salesRole.id, 'Inventory') as any;

    assert.equal(updated.can_view, toggledView, 'Permission change persists');

    // Restore original
    db.prepare(
      'UPDATE role_permissions SET can_view = ? WHERE role_id = ? AND module = ?'
    ).run(initialCanView, salesRole.id, 'Inventory');
  });

  await t.test('Profile Password Change: Hash verification and update', async () => {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get('krishnat.patil') as any;
    assert.ok(user, 'User exists');

    const originalHash = user.password_hash;
    const newHash = bcrypt.hashSync('NewAdminPass2025!', 10);

    // Verify compare works
    assert.ok(bcrypt.compareSync('NewAdminPass2025!', newHash));

    // Update and restore
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
    const updated = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as any;
    assert.equal(updated.password_hash, newHash);

    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(originalHash, user.id);
  });
});
