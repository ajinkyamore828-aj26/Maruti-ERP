import { db } from '../db/connection.js';
import { v4 as uuidv4 } from 'uuid';

export function logAudit(
  userName: string,
  action: 'Created' | 'Updated' | 'Approved' | 'Quality Check' | 'Deleted' | 'Released' | 'Dispatched' | 'Cancelled',
  module: string,
  entityId?: string,
  details?: string,
  userId?: string,
  ipAddress: string = '127.0.0.1'
) {
  try {
    const id = `AUD-${uuidv4().substring(0, 8).toUpperCase()}`;
    const now = new Date();
    // Format: "21 Apr 2025, 10:24"
    const formattedDate = `${now.getDate()} ${now.toLocaleString('en-US', { month: 'short' })} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, action, module, entity_id, details, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, formattedDate, userId || null, userName, action, module, entityId || null, details || null, ipAddress);
  } catch (err) {
    console.error('[Audit Logger Error]', err);
  }
}
