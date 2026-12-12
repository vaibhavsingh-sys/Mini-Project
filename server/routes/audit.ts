import { Router } from 'express';
import { db } from '../db/database';

export const auditRouter = Router();

auditRouter.get('/', (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 200;
    const rows = db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?').all(limit) as any[];

    const parsed = rows.map(r => ({
      id: r.id,
      timestamp: r.timestamp,
      userId: r.user_id,
      userName: r.user_name,
      userRole: r.user_role,
      action: r.action,
      resourceType: r.resource_type,
      resourceId: r.resource_id,
      resourceName: r.resource_name,
      caseId: r.case_id,
      ipAddress: r.ip_address,
      deviceInfo: r.device_info,
      result: r.result,
      severity: r.severity,
      details: r.details,
      technicalIdentifier: r.technical_identifier,
    }));

    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
