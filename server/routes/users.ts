import { Router } from 'express';
import { db } from '../db/database';
import { ServerAuditService } from '../services/audit';

export const usersRouter = Router();

usersRouter.get('/', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM users ORDER BY created_at ASC').all() as any[];
    const parsed = rows.map(r => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      status: r.status,
      badgeNumber: r.badge_number,
      department: r.department,
      lastLogin: r.last_login,
      createdAt: r.created_at,
    }));
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

usersRouter.post('/', (req, res) => {
  try {
    const { name, email, role, department, badgeNumber } = req.body;
    if (!name || !email || !role) {
      return res.status(400).json({ error: 'Name, email, and role are required.' });
    }

    const id = 'usr_' + Math.random().toString(36).substring(2, 9);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, name, email, role, status, badge_number, department, last_login, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, email, role, 'ACTIVE', badgeNumber || 'DFIR-USR', department || 'Incident Response', now, now);

    ServerAuditService.log({
      action: 'USER_CREATED',
      userId: 'usr_sarah_lin',
      userName: 'Sarah Lin, CISSP',
      userRole: 'ADMIN',
      resourceType: 'USER',
      resourceId: id,
      resourceName: name,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `New investigator account provisioned: ${name} with role ${role}.`,
    });

    res.status(201).json({
      id,
      name,
      email,
      role,
      status: 'ACTIVE',
      badgeNumber,
      department,
      lastLogin: now,
      createdAt: now,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

usersRouter.patch('/:id/role', (req, res) => {
  try {
    const { role } = req.body;
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
    res.json({ success: true, role });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

usersRouter.patch('/:id/status', (req, res) => {
  try {
    const user = db.prepare('SELECT status FROM users WHERE id = ?').get(req.params.id) as any;
    if (!user) return res.status(404).json({ error: 'User not found' });
    const nextStatus = user.status === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE';
    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(nextStatus, req.params.id);
    res.json({ success: true, status: nextStatus });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
