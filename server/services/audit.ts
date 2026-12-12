import { db } from '../db/database';

export interface AuditLogEntry {
  action: string;
  userId: string;
  userName: string;
  userRole: string;
  resourceType: 'CASE' | 'EVIDENCE' | 'ANCHOR' | 'REPORT' | 'USER' | 'SYSTEM';
  resourceId: string;
  resourceName: string;
  caseId?: string | null;
  ipAddress?: string;
  deviceInfo?: string;
  result: 'SUCCESS' | 'FAILURE' | 'ALERT';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: string;
  technicalIdentifier?: string | null;
}

export class ServerAuditService {
  static log(entry: AuditLogEntry) {
    const id = 'aud_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
    const timestamp = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO audit_logs (
        id, timestamp, user_id, user_name, user_role, action,
        resource_type, resource_id, resource_name, case_id,
        ip_address, device_info, result, severity, details, technical_identifier
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      timestamp,
      entry.userId,
      entry.userName,
      entry.userRole,
      entry.action,
      entry.resourceType,
      entry.resourceId,
      entry.resourceName,
      entry.caseId || null,
      entry.ipAddress || '127.0.0.1',
      entry.deviceInfo || 'Node.js Backend / Enterprise SecOps',
      entry.result,
      entry.severity,
      entry.details,
      entry.technicalIdentifier || null
    );

    return { id, timestamp, ...entry };
  }

  static getAll(limit = 100) {
    return db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?').all(limit);
  }
}
