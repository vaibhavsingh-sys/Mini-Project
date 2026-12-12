import { Router } from 'express';
import { db } from '../db/database';
import { ServerAuditService } from '../services/audit';

export const casesRouter = Router();

// GET all cases
casesRouter.get('/', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM cases ORDER BY updated_at DESC').all() as any[];
    const parsed = rows.map(r => ({
      ...r,
      caseNumber: r.case_number,
      assignedInvestigatorId: r.assigned_investigator_id,
      assignedInvestigatorName: r.assigned_investigator_name,
      incidentStartDate: r.incident_start_date,
      incidentEndDate: r.incident_end_date,
      evidenceCount: r.evidence_count,
      integrityAlertCount: r.integrity_alert_count,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      tags: r.tags ? JSON.parse(r.tags) : [],
    }));
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET case by ID
casesRouter.get('/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM cases WHERE id = ? OR case_number = ?').get(req.params.id, req.params.id) as any;
    if (!row) {
      return res.status(404).json({ error: 'Case docket not found' });
    }
    const parsed = {
      ...row,
      caseNumber: row.case_number,
      assignedInvestigatorId: row.assigned_investigator_id,
      assignedInvestigatorName: row.assigned_investigator_name,
      incidentStartDate: row.incident_start_date,
      incidentEndDate: row.incident_end_date,
      evidenceCount: row.evidence_count,
      integrityAlertCount: row.integrity_alert_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      tags: row.tags ? JSON.parse(row.tags) : [],
    };
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST create new case
casesRouter.post('/', (req, res) => {
  try {
    const {
      title,
      description,
      type,
      severity,
      assignedInvestigatorId,
      assignedInvestigatorName,
      incidentStartDate,
      incidentEndDate,
      tags = [],
    } = req.body;

    if (!title || !type || !severity) {
      return res.status(400).json({ error: 'Title, type, and severity are required.' });
    }

    const countRow = db.prepare('SELECT COUNT(*) as count FROM cases').get() as { count: number };
    const caseNumber = `CS-2026-${String(countRow.count + 43).padStart(3, '0')}`;
    const id = 'case_' + caseNumber.toLowerCase().replace(/-/g, '_');
    const now = new Date().toISOString();

    const insert = db.prepare(`
      INSERT INTO cases (
        id, case_number, title, description, type, severity, status,
        assigned_investigator_id, assigned_investigator_name, incident_start_date, incident_end_date,
        tags, evidence_count, integrity_alert_count, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run(
      id,
      caseNumber,
      title,
      description || '',
      type,
      severity,
      'Active',
      assignedInvestigatorId || 'usr_marcus_vance',
      assignedInvestigatorName || 'Marcus Vance, GCFA',
      incidentStartDate || now,
      incidentEndDate || null,
      JSON.stringify(tags.length ? tags : ['IncidentTriage']),
      0,
      0,
      now,
      now
    );

    // Audit log
    ServerAuditService.log({
      action: 'CASE_CREATED',
      userId: assignedInvestigatorId || 'usr_marcus_vance',
      userName: assignedInvestigatorName || 'Marcus Vance, GCFA',
      userRole: 'INVESTIGATOR',
      resourceType: 'CASE',
      resourceId: id,
      resourceName: `${caseNumber}: ${title}`,
      caseId: id,
      result: 'SUCCESS',
      severity: severity === 'Critical' ? 'MEDIUM' : 'LOW',
      details: `New digital investigation docket opened and committed to persistent SQLite store.`,
    });

    res.status(201).json({
      id,
      caseNumber,
      title,
      description,
      type,
      severity,
      status: 'Active',
      assignedInvestigatorId,
      assignedInvestigatorName,
      incidentStartDate,
      incidentEndDate,
      tags,
      evidenceCount: 0,
      integrityAlertCount: 0,
      createdAt: now,
      updatedAt: now,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH status
casesRouter.patch('/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    const now = new Date().toISOString();
    db.prepare('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?').run(status, now, req.params.id);

    ServerAuditService.log({
      action: 'CASE_UPDATED',
      userId: 'usr_marcus_vance',
      userName: 'Marcus Vance, GCFA',
      userRole: 'INVESTIGATOR',
      resourceType: 'CASE',
      resourceId: req.params.id,
      resourceName: req.params.id,
      caseId: req.params.id,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `Case docket status transitioned to ${status}.`,
    });

    res.json({ success: true, status });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
