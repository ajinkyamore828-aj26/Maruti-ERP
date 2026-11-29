import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { seedRbacAndUsers } from './seed_rbac.js';
import { seedIntegrationsAndAudit } from './seed_integrations_and_audit.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.resolve(__dirname, '../../polymeros.db');
const SCHEMA_PATH = path.resolve(__dirname, './schema.sql');

export const db = new Database(DB_PATH, { verbose: undefined });

// Enable Foreign Keys and Write-Ahead Logging for ACID durability
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');

export function initDatabase() {
  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  db.exec(schemaSql);
  // Auto-seed RBAC roles, permissions and users matching UI reference blueprint
  seedRbacAndUsers(db);
  // Auto-seed Integrations and reference Audit Logs
  seedIntegrationsAndAudit();
  console.log('[Database] Schema initialized successfully.');
}

// Transaction execution helper
export function runTransaction<T>(fn: () => T): T {
  const tx = db.transaction(fn);
  return tx();
}

export default db;
