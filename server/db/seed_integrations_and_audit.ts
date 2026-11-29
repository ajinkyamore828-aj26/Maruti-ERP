import { db } from './connection.js';

export function seedIntegrationsAndAudit() {
  // 1. Migrate audit_logs table to allow all action types and new columns
  try {
    const tableInfo: any = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='audit_logs'").get();
    if (tableInfo && tableInfo.sql && tableInfo.sql.includes("action IN ('Created'")) {
      db.exec(`
        PRAGMA foreign_keys = OFF;
        CREATE TABLE IF NOT EXISTS audit_logs_new (
          id TEXT PRIMARY KEY,
          timestamp TEXT NOT NULL DEFAULT (datetime('now')),
          user_id TEXT,
          user_name TEXT NOT NULL,
          action TEXT NOT NULL,
          module TEXT NOT NULL,
          entity_id TEXT,
          details TEXT,
          ip_address TEXT,
          severity TEXT DEFAULT 'info',
          user_agent TEXT DEFAULT 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/118.0.0.0',
          related_data TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        );
        INSERT OR IGNORE INTO audit_logs_new (id, timestamp, user_id, user_name, action, module, entity_id, details, ip_address)
        SELECT id, timestamp, user_id, user_name, action, module, entity_id, details, ip_address FROM audit_logs;
        DROP TABLE audit_logs;
        ALTER TABLE audit_logs_new RENAME TO audit_logs;
        PRAGMA foreign_keys = ON;
      `);
    } else {
      try { db.exec("ALTER TABLE audit_logs ADD COLUMN severity TEXT DEFAULT 'info'"); } catch (e) {}
      try { db.exec("ALTER TABLE audit_logs ADD COLUMN user_agent TEXT DEFAULT 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/118.0.0.0'"); } catch (e) {}
      try { db.exec("ALTER TABLE audit_logs ADD COLUMN related_data TEXT"); } catch (e) {}
    }
  } catch (e) {}

  // 2. Create integrations table
  db.exec(`
    CREATE TABLE IF NOT EXISTS integrations (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      provider TEXT NOT NULL,
      purpose TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Not Configured',
      is_enabled INTEGER NOT NULL DEFAULT 0,
      last_tested TEXT,
      test_result_message TEXT,
      config_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notification_preferences (
      id TEXT PRIMARY KEY,
      channel TEXT NOT NULL,
      event_key TEXT NOT NULL,
      event_name TEXT NOT NULL,
      description TEXT NOT NULL,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      UNIQUE(channel, event_key)
    );
  `);

  // 3. Seed Integrations if empty
  const countIntegrations = db.prepare('SELECT COUNT(*) as count FROM integrations').get().count;
  if (countIntegrations === 0) {
    const integrationsData = [
      {
        id: 'email',
        category: 'Email',
        name: 'Email',
        provider: 'SMTP',
        purpose: 'Send notifications and alerts',
        status: 'Connected',
        is_enabled: 1,
        last_tested: '28 Oct 2025, 02:15 PM',
        test_result_message: 'SMTP handshake successful (smtp.gmail.com:587 TLS)',
        config_json: JSON.stringify({
          provider: 'SMTP',
          host: 'smtp.gmail.com',
          port: '587',
          username: 'ajinkya@marutipolymers.in',
          encryption: 'TLS',
          senderName: 'Maruti Polymers',
          senderEmail: 'no-reply@marutipolymers.in',
          passwordMasked: '••••••••••••'
        })
      },
      {
        id: 'sms',
        category: 'SMS',
        name: 'SMS',
        provider: 'Twilio',
        purpose: 'Send SMS notifications',
        status: 'Not Configured',
        is_enabled: 0,
        last_tested: null,
        test_result_message: null,
        config_json: JSON.stringify({
          provider: 'Twilio',
          accountSid: '',
          authTokenMasked: '',
          senderId: 'MARUTI'
        })
      },
      {
        id: 'payment',
        category: 'Payment Gateway',
        name: 'Payment Gateway',
        provider: 'Razorpay',
        purpose: 'Provide online payments',
        status: 'Not Configured',
        is_enabled: 0,
        last_tested: null,
        test_result_message: null,
        config_json: JSON.stringify({
          provider: 'Razorpay',
          keyId: '',
          keySecretMasked: '',
          environment: 'Test',
          webhookSecret: ''
        })
      },
      {
        id: 'maps',
        category: 'Maps & Location',
        name: 'Maps & Location',
        provider: 'Google Maps',
        purpose: 'Geocoding and location services',
        status: 'Configured',
        is_enabled: 1,
        last_tested: '25 Oct 2025, 11:42 AM',
        test_result_message: 'Geocoding API verified for Kolhapur MIDC coordinates',
        config_json: JSON.stringify({
          provider: 'Google Maps',
          apiKeyMasked: 'AIzaSyD••••••••••••••••••••••••••••',
          services: ['Geocoding', 'Distance Matrix'],
          defaultRegion: 'IN'
        })
      },
      {
        id: 'storage',
        category: 'Cloud Storage',
        name: 'Cloud Storage',
        provider: 'AWS S3',
        purpose: 'Store files and documents',
        status: 'Not Configured',
        is_enabled: 0,
        last_tested: null,
        test_result_message: null,
        config_json: JSON.stringify({
          provider: 'AWS S3',
          bucketName: 'maruti-polymers-vault',
          region: 'ap-south-1',
          accessKeyId: '',
          secretAccessKeyMasked: '',
          pathPrefix: 'erp-docs/'
        })
      },
      // Other Integrations matching reference image
      {
        id: 'zoho_crm',
        category: 'Other Integrations',
        name: 'Zoho CRM',
        provider: 'Zoho CRM',
        purpose: 'Customer relationship management',
        status: 'Not Configured',
        is_enabled: 0,
        last_tested: null,
        test_result_message: null,
        config_json: JSON.stringify({
          clientId: '',
          clientSecretMasked: '',
          domain: 'https://accounts.zoho.in'
        })
      },
      {
        id: 'tally',
        category: 'Other Integrations',
        name: 'Tally',
        provider: 'Tally XML Server',
        purpose: 'Accounting and finance integration',
        status: 'Configured',
        is_enabled: 1,
        last_tested: '24 Oct 2025, 05:30 PM',
        test_result_message: 'Tally ODBC & XML gateway connected at port 9000',
        config_json: JSON.stringify({
          host: 'localhost',
          port: '9000',
          companyName: 'Maruti Polymers Kolhapur',
          syncLedgers: true
        })
      },
      {
        id: 'google_analytics',
        category: 'Other Integrations',
        name: 'Google Analytics',
        provider: 'Google Analytics 4',
        purpose: 'Website visitor analytics',
        status: 'Configured',
        is_enabled: 1,
        last_tested: '20 Oct 2025, 10:00 AM',
        test_result_message: 'GA4 Tag verified active on b2b.marutipolymers.in',
        config_json: JSON.stringify({
          measurementId: 'G-MP882194K',
          apiSecretMasked: '••••••••••••'
        })
      },
      {
        id: 'whatsapp',
        category: 'Other Integrations',
        name: 'WhatsApp Business',
        provider: 'Meta Cloud API',
        purpose: 'Business messaging',
        status: 'Not Configured',
        is_enabled: 0,
        last_tested: null,
        test_result_message: null,
        config_json: JSON.stringify({
          phoneNumberId: '',
          wabaId: '',
          permanentTokenMasked: ''
        })
      },
      {
        id: 'slack',
        category: 'Other Integrations',
        name: 'Slack',
        provider: 'Slack Webhooks',
        purpose: 'Team communication',
        status: 'Not Configured',
        is_enabled: 0,
        last_tested: null,
        test_result_message: null,
        config_json: JSON.stringify({
          webhookUrlMasked: '',
          defaultChannel: '#plant-alerts'
        })
      }
    ];

    const insertIntegration = db.prepare(`
      INSERT INTO integrations (id, category, name, provider, purpose, status, is_enabled, last_tested, test_result_message, config_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of integrationsData) {
      insertIntegration.run(
        item.id,
        item.category,
        item.name,
        item.provider,
        item.purpose,
        item.status,
        item.is_enabled,
        item.last_tested,
        item.test_result_message,
        item.config_json
      );
    }
  }

  // 4. Seed Notification Preferences if empty
  const countPrefs = db.prepare('SELECT COUNT(*) as count FROM notification_preferences').get().count;
  if (countPrefs === 0) {
    const prefsData = [
      { id: 'NP-01', channel: 'Email', event_key: 'new_enquiry', event_name: 'New Enquiry', description: 'Notify on new enquiry submission', is_enabled: 1 },
      { id: 'NP-02', channel: 'Email', event_key: 'order_confirmation', event_name: 'Order Confirmation', description: 'Notify on order confirmation', is_enabled: 1 },
      { id: 'NP-03', channel: 'Email', event_key: 'production_update', event_name: 'Production Update', description: 'Notify on production status changes', is_enabled: 1 },
      { id: 'NP-04', channel: 'Email', event_key: 'invoice_generated', event_name: 'Invoice Generated', description: 'Notify when invoice is created', is_enabled: 1 },
      { id: 'NP-05', channel: 'Email', event_key: 'security_alert', event_name: 'Security Alert', description: 'Notify on security events', is_enabled: 1 },
      { id: 'NP-06', channel: 'SMS', event_key: 'dispatch_alert', event_name: 'Gate Pass & Dispatch Release', description: 'SMS driver on vehicle dispatch release', is_enabled: 1 },
      { id: 'NP-07', channel: 'SMS', event_key: 'quality_hold', event_name: 'Quality Hold Alert', description: 'SMS plant manager on quarantined batch', is_enabled: 1 },
      { id: 'NP-08', channel: 'SMS', event_key: 'otp_auth', event_name: 'Two-Factor Auth OTP', description: 'SMS OTP for sensitive administrative actions', is_enabled: 1 }
    ];

    const insertPref = db.prepare(`
      INSERT INTO notification_preferences (id, channel, event_key, event_name, description, is_enabled)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const p of prefsData) {
      insertPref.run(p.id, p.channel, p.event_key, p.event_name, p.description, p.is_enabled);
    }
  }

  // 5. Seed detailed reference Audit Logs matching Image 1
  const refCount = db.prepare("SELECT COUNT(*) as count FROM audit_logs WHERE id LIKE 'AUD-REF-%'").get().count;
  if (refCount < 8) {
    const referenceLogs = [
      {
        id: 'AUD-REF-01',
        timestamp: '31 Oct 2025, 10:24 AM',
        user_id: 'USR-01',
        user_name: 'Krishnat Patil',
        action: 'Created',
        module: 'Users',
        entity_id: 'usr_12345',
        details: 'New user "Rohit Patil" added',
        ip_address: '192.168.1.45',
        severity: 'info',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/118.0.0.0',
        related_data: JSON.stringify({
          userId: 'usr_12345',
          name: 'Rohit Patil',
          email: 'rohit.patil@marutipolymers.in',
          role: 'Production Supervisor',
          department: 'Production',
          status: 'Active'
        })
      },
      {
        id: 'AUD-REF-02',
        timestamp: '30 Oct 2025, 04:15 PM',
        user_id: 'USR-02',
        user_name: 'Priya Patil',
        action: 'Updated',
        module: 'Roles & Permissions',
        entity_id: 'ROLE-03',
        details: 'Role "Sales Manager" permissions modified',
        ip_address: '192.168.1.20',
        severity: 'info',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/118.0.0.0',
        related_data: JSON.stringify({
          roleId: 'ROLE-03',
          roleName: 'Sales Manager',
          modifiedModule: 'Dispatch',
          changedPermissions: 'View, Create, Edit, Export (Delete disabled)',
          modifiedBy: 'Priya Patil'
        })
      },
      {
        id: 'AUD-REF-03',
        timestamp: '30 Oct 2025, 11:42 AM',
        user_id: 'USR-03',
        user_name: 'Rohit Deshmukh',
        action: 'Created',
        module: 'Inventory',
        entity_id: 'SM-2025-089',
        details: 'Stock adjustment for MAT-001',
        ip_address: '192.168.1.78',
        severity: 'info',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/119.0',
        related_data: JSON.stringify({
          movementId: 'SM-2025-089',
          materialCode: 'RM-001',
          materialName: 'PP Resin Homopolymer',
          adjustmentQty: '+1,500 kg',
          reason: 'Physical inventory cycle count reconciliation'
        })
      },
      {
        id: 'AUD-REF-04',
        timestamp: '29 Oct 2025, 03:10 PM',
        user_id: 'USR-04',
        user_name: 'Sneha Kulkarni',
        action: 'Created',
        module: 'Production',
        entity_id: 'WO-10023',
        details: 'Production order PO-10023',
        ip_address: '192.168.1.56',
        severity: 'info',
        user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/118.0.0.0',
        related_data: JSON.stringify({
          workOrderId: 'WO-10023',
          productSku: 'CP-250-PP',
          plannedQty: '50,000 pcs',
          allocatedMachine: 'M-01 (Automatic Cup Thermoforming)',
          targetDate: '02 Nov 2025'
        })
      },
      {
        id: 'AUD-REF-05',
        timestamp: '29 Oct 2025, 01:25 PM',
        user_id: 'USR-05',
        user_name: 'Vivek Jadhav',
        action: 'Deleted',
        module: 'Sales & CRM',
        entity_id: 'CUST-089',
        details: 'Customer "RBC Traders" removed',
        ip_address: '192.168.1.34',
        severity: 'warning',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edge/118.0.2088.76',
        related_data: JSON.stringify({
          customerCode: 'CUST-089',
          customerName: 'RBC Traders, Sangli',
          deletedBy: 'Vivek Jadhav',
          remarks: 'Duplicate record merged into parent account'
        })
      },
      {
        id: 'AUD-REF-06',
        timestamp: '28 Oct 2025, 09:15 AM',
        user_id: 'USR-06',
        user_name: 'Neha Shah',
        action: 'Updated',
        module: 'Invoicing & Accounting',
        entity_id: 'INV-0045',
        details: 'Invoice INV-0045 modified',
        ip_address: '192.168.1.67',
        severity: 'info',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/118.0.0.0',
        related_data: JSON.stringify({
          invoiceNumber: 'INV-2025-0045',
          customerName: 'Kalyani Packaging Pvt Ltd',
          totalAmount: '₹ 2,45,600.00',
          changeDescription: 'Updated transporter vehicle number MH-09-EM-4512 on e-way bill'
        })
      },
      {
        id: 'AUD-REF-07',
        timestamp: '28 Oct 2025, 11:00 AM',
        user_id: null,
        user_name: 'Sagar Bhosale',
        action: 'Login',
        module: 'System',
        entity_id: 'SES-0982',
        details: 'User logged in',
        ip_address: '192.168.1.21',
        severity: 'info',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/118.0.0.0',
        related_data: JSON.stringify({
          loginStatus: 'Success',
          authMethod: 'Session Token (TLS 1.3)',
          location: 'Kolhapur Plant Office LAN'
        })
      },
      {
        id: 'AUD-REF-08',
        timestamp: '27 Oct 2025, 06:12 PM',
        user_id: null,
        user_name: 'Pooja Sawant',
        action: 'Failed',
        module: 'Integrations',
        entity_id: 'INT-MAPS',
        details: 'API connection timeout (Google Maps API)',
        ip_address: '192.168.1.89',
        severity: 'error',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/118.0.0.0',
        related_data: JSON.stringify({
          integrationId: 'maps',
          provider: 'Google Maps Geocoding',
          endpoint: 'https://maps.googleapis.com/maps/api/geocode/json',
          httpStatus: 408,
          errorDiagnostic: 'Gateway timeout after 10000ms. Check external network firewall rules.'
        })
      }
    ];

    const insertAudit = db.prepare(`
      INSERT OR REPLACE INTO audit_logs (id, timestamp, user_id, user_name, action, module, entity_id, details, ip_address, severity, user_agent, related_data)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const log of referenceLogs) {
      insertAudit.run(
        log.id,
        log.timestamp,
        log.user_id,
        log.user_name,
        log.action,
        log.module,
        log.entity_id,
        log.details,
        log.ip_address,
        log.severity,
        log.user_agent,
        log.related_data
      );
    }
  }

  console.log('[Database] Integrations and Audit Logs seeded successfully.');
}
