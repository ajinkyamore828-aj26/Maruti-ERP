import test from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../server/db/connection.js';
import { seedIntegrationsAndAudit } from '../server/db/seed_integrations_and_audit.js';

test('Audit Logs & Integration Settings Workflows', async (t) => {
  seedIntegrationsAndAudit();

  await t.test('Audit Logs: Seeded reference logs exist and match reference data', async () => {
    const logs = db.prepare('SELECT * FROM audit_logs WHERE ip_address IS NOT NULL').all() as any[];
    assert.ok(logs.length >= 8, 'Should have at least 8 seeded audit logs');

    const rohitLog = logs.find(l => l.user_name === 'Krishnat Patil' && l.module === 'Users' && l.action === 'Created');
    assert.ok(rohitLog, 'Reference log for Krishnat Patil adding user should exist');
    assert.equal(rohitLog.module, 'Users');
    assert.equal(rohitLog.ip_address, '192.168.1.45');
    assert.equal(rohitLog.severity, 'info');

    const failedLog = logs.find(l => l.action === 'Failed' && l.module === 'Integrations');
    assert.ok(failedLog, 'Reference error log for API connection failure should exist');
    assert.equal(failedLog.severity, 'error');
  });

  await t.test('Audit Logs: Filtering by module, severity, and action', async () => {
    const userLogs = db.prepare('SELECT * FROM audit_logs WHERE module = ?').all('Users') as any[];
    assert.ok(userLogs.length >= 1, 'Should filter logs by module Users');

    const errorLogs = db.prepare('SELECT * FROM audit_logs WHERE severity = ?').all('error') as any[];
    assert.ok(errorLogs.length >= 1, 'Should filter logs by severity error');

    const deleteLogs = db.prepare('SELECT * FROM audit_logs WHERE action = ?').all('Deleted') as any[];
    assert.ok(deleteLogs.length >= 1, 'Should filter logs by action Deleted');
  });

  await t.test('Audit Logs: Search across user_name, module, action, and details', async () => {
    const searchTerm = '%rohit%';
    const searched = db.prepare(`
      SELECT * FROM audit_logs 
      WHERE LOWER(user_name) LIKE ? OR LOWER(details) LIKE ?
    `).all(searchTerm, searchTerm) as any[];

    assert.ok(searched.length >= 1, 'Should find logs matching search term');
  });

  await t.test('Integrations: All required provider categories are initialized', async () => {
    const items = db.prepare('SELECT * FROM integrations').all() as any[];
    assert.ok(items.length >= 8, 'Should have standard integrations seeded');

    const email = items.find(i => i.id === 'email');
    assert.ok(email, 'Email integration exists');
    assert.equal(email.status, 'Connected');
    assert.equal(email.is_enabled, 1);

    const sms = items.find(i => i.id === 'sms');
    assert.ok(sms, 'SMS integration exists');
    assert.equal(sms.status, 'Not Configured');

    const maps = items.find(i => i.id === 'maps');
    assert.ok(maps, 'Maps integration exists');
    assert.equal(maps.status, 'Configured');
  });

  await t.test('Integrations: Save and persist provider configuration', async () => {
    const testConfig = {
      provider: 'SMTP',
      host: 'mail.marutipolymers.in',
      port: '465',
      username: 'dispatch@marutipolymers.in',
      encryption: 'SSL'
    };

    db.prepare(`
      UPDATE integrations 
      SET config_json = ?, status = 'Connected' 
      WHERE id = 'email'
    `).run(JSON.stringify(testConfig));

    const updated = db.prepare("SELECT * FROM integrations WHERE id = 'email'").get() as any;
    const parsed = JSON.parse(updated.config_json);
    assert.equal(parsed.host, 'mail.marutipolymers.in');
    assert.equal(parsed.port, '465');

    // Restore default
    const originalConfig = {
      provider: 'SMTP',
      host: 'smtp.gmail.com',
      port: '587',
      username: 'ajinkya@marutipolymers.in',
      encryption: 'TLS',
      senderName: 'Maruti Polymers',
      senderEmail: 'no-reply@marutipolymers.in',
      passwordMasked: '••••••••••••'
    };
    db.prepare("UPDATE integrations SET config_json = ? WHERE id = 'email'").run(JSON.stringify(originalConfig));
  });

  await t.test('Integrations: Enable/Disable toggle updates state', async () => {
    const tally = db.prepare("SELECT is_enabled, status FROM integrations WHERE id = 'tally'").get() as any;
    const toggled = tally.is_enabled === 1 ? 0 : 1;

    db.prepare("UPDATE integrations SET is_enabled = ? WHERE id = 'tally'").run(toggled);
    const after = db.prepare("SELECT is_enabled FROM integrations WHERE id = 'tally'").get() as any;
    assert.equal(after.is_enabled, toggled, 'Toggle should persist in database');

    // Restore
    db.prepare("UPDATE integrations SET is_enabled = ? WHERE id = 'tally'").run(tally.is_enabled);
  });

  await t.test('Notification Preferences: Toggling triggers updates channel settings', async () => {
    const pref = db.prepare("SELECT * FROM notification_preferences WHERE event_key = 'new_enquiry'").get() as any;
    assert.ok(pref, 'New Enquiry notification preference exists');

    const toggledVal = pref.is_enabled === 1 ? 0 : 1;
    db.prepare("UPDATE notification_preferences SET is_enabled = ? WHERE id = ?").run(toggledVal, pref.id);

    const check = db.prepare("SELECT is_enabled FROM notification_preferences WHERE id = ?").get(pref.id) as any;
    assert.equal(check.is_enabled, toggledVal);

    // Restore
    db.prepare("UPDATE notification_preferences SET is_enabled = ? WHERE id = ?").run(pref.is_enabled, pref.id);
  });
});
