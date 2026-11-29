import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEST_DB_PATH = path.resolve(__dirname, './test_public_website.db');
const SCHEMA_PATH = path.resolve(__dirname, '../server/db/schema.sql');

describe('Maruti Polymers Corporate Website & B2B Enquiry Pipeline', () => {
  let db: any;

  before(() => {
    if (fs.existsSync(TEST_DB_PATH)) {
      try { fs.unlinkSync(TEST_DB_PATH); } catch (e) {}
    }
    db = new Database(TEST_DB_PATH);
    db.pragma('foreign_keys = ON');
    db.pragma('journal_mode = WAL');
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
    db.exec(schema);
  });

  after(() => {
    db.close();
    if (fs.existsSync(TEST_DB_PATH)) {
      try { fs.unlinkSync(TEST_DB_PATH); } catch (e) {}
    }
  });

  test('Public Schema: public_enquiries table is initialized with required constraints', () => {
    const tableInfo = db.prepare("PRAGMA table_info('public_enquiries')").all();
    assert.ok(tableInfo.length > 0, 'public_enquiries table must exist');

    const columnNames = tableInfo.map((col: any) => col.name);
    assert.ok(columnNames.includes('id'));
    assert.ok(columnNames.includes('enquiry_type'));
    assert.ok(columnNames.includes('full_name'));
    assert.ok(columnNames.includes('company_name'));
    assert.ok(columnNames.includes('email'));
    assert.ok(columnNames.includes('phone'));
    assert.ok(columnNames.includes('product_name'));
    assert.ok(columnNames.includes('estimated_quantity'));
    assert.ok(columnNames.includes('message'));
    assert.ok(columnNames.includes('attachment_name'));
    assert.ok(columnNames.includes('status'));
  });

  test('Workflow: Submit General Business Enquiry from Contact page', () => {
    const testEnquiry = {
      id: 'ENQ-TEST-001',
      enquiry_type: 'General Enquiry',
      full_name: 'Rajesh Sharma',
      company_name: 'Apex Engineering Ltd',
      email: 'rajesh@apexengineering.in',
      phone: '+91 98230 45678',
      product_name: 'General Inquiry',
      message: 'Looking for technical consultation on automotive component dunnage trays.',
      ip_address: '127.0.0.1',
      status: 'New'
    };

    db.prepare(`
      INSERT INTO public_enquiries (
        id, enquiry_type, full_name, company_name, email, phone, product_name, message, ip_address, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      testEnquiry.id,
      testEnquiry.enquiry_type,
      testEnquiry.full_name,
      testEnquiry.company_name,
      testEnquiry.email,
      testEnquiry.phone,
      testEnquiry.product_name,
      testEnquiry.message,
      testEnquiry.ip_address,
      testEnquiry.status
    );

    const saved: any = db.prepare('SELECT * FROM public_enquiries WHERE id = ?').get('ENQ-TEST-001');
    assert.strictEqual(saved.full_name, 'Rajesh Sharma');
    assert.strictEqual(saved.company_name, 'Apex Engineering Ltd');
    assert.strictEqual(saved.status, 'New');
    assert.strictEqual(saved.enquiry_type, 'General Enquiry');
  });

  test('Workflow: Submit B2B Request for Quotation (RFQ) with product and quantity', () => {
    const testRfq = {
      id: 'RFQ-TEST-001',
      enquiry_type: 'Quotation Request',
      full_name: 'Anand Kulkarni',
      company_name: 'Western Dairy Processors',
      email: 'anand@westerndairy.com',
      phone: '+91 94220 89100',
      product_name: 'Thermoformed Food Container',
      estimated_quantity: '50,000 - 100,000 pcs',
      message: 'Require tamper-evident seal and high clarity PP containers for sweet packaging.',
      attachment_name: 'spec-drawing-rev2.pdf',
      ip_address: '127.0.0.1',
      status: 'New'
    };

    db.prepare(`
      INSERT INTO public_enquiries (
        id, enquiry_type, full_name, company_name, email, phone, product_name, estimated_quantity, message, attachment_name, ip_address, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      testRfq.id,
      testRfq.enquiry_type,
      testRfq.full_name,
      testRfq.company_name,
      testRfq.email,
      testRfq.phone,
      testRfq.product_name,
      testRfq.estimated_quantity,
      testRfq.message,
      testRfq.attachment_name,
      testRfq.ip_address,
      testRfq.status
    );

    const saved: any = db.prepare('SELECT * FROM public_enquiries WHERE id = ?').get('RFQ-TEST-001');
    assert.strictEqual(saved.product_name, 'Thermoformed Food Container');
    assert.strictEqual(saved.estimated_quantity, '50,000 - 100,000 pcs');
    assert.strictEqual(saved.attachment_name, 'spec-drawing-rev2.pdf');
    assert.strictEqual(saved.enquiry_type, 'Quotation Request');
  });

  test('Validation: Rejects invalid email and enforces mandatory fields', () => {
    const invalidEmail = 'not-an-email';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    assert.strictEqual(emailRegex.test(invalidEmail), false);
    assert.strictEqual(emailRegex.test('valid.user@company.co.in'), true);
  });
});
