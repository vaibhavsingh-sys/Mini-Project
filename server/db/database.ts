import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database file path
const DB_PATH = path.resolve(__dirname, '../../server/chainshield.db');
const SCHEMA_PATH = path.resolve(__dirname, 'schema.sql');

// Ensure database directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize Schema
export function initDatabase() {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schema);

  // Check if users table is empty; if so, populate initial seed
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    seedInitialData();
  }
}

function seedInitialData() {
  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, role, status, badge_number, department, last_login, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialUsers = [
    {
      id: 'usr_sarah_lin',
      name: 'Sarah Lin, CISSP',
      email: 'sarah.lin@chainshield.dfir',
      role: 'ADMIN',
      status: 'ACTIVE',
      badge_number: 'DFIR-001',
      department: 'Cybersecurity Incident Response & SecOps',
      last_login: '2026-10-07T14:32:10Z',
      created_at: '2025-11-12T09:00:00Z',
    },
    {
      id: 'usr_marcus_vance',
      name: 'Marcus Vance, GCFA',
      email: 'marcus.vance@chainshield.dfir',
      role: 'INVESTIGATOR',
      status: 'ACTIVE',
      badge_number: 'DFIR-014',
      department: 'Digital Forensics & Incident Response',
      last_login: '2026-10-07T16:15:44Z',
      created_at: '2026-01-10T10:30:00Z',
    },
    {
      id: 'usr_elena_rostova',
      name: 'Elena Rostova, GCFE',
      email: 'elena.rostova@chainshield.dfir',
      role: 'FORENSIC_ANALYST',
      status: 'ACTIVE',
      badge_number: 'DFIR-028',
      department: 'Threat Intelligence & Reverse Engineering',
      last_login: '2026-10-06T18:40:00Z',
      created_at: '2026-02-15T11:00:00Z',
    },
    {
      id: 'usr_david_chen',
      name: 'David Chen, Esq.',
      email: 'david.chen@chainshield.dfir',
      role: 'LEGAL_REVIEWER',
      status: 'ACTIVE',
      badge_number: 'LEG-102',
      department: 'Office of General Counsel & Compliance',
      last_login: '2026-10-05T09:12:00Z',
      created_at: '2026-03-01T08:00:00Z',
    },
  ];

  for (const u of initialUsers) {
    insertUser.run(u.id, u.name, u.email, u.role, u.status, u.badge_number, u.department, u.last_login, u.created_at);
  }

  // Seed Cases
  const insertCase = db.prepare(`
    INSERT INTO cases (id, case_number, title, description, type, severity, status, assigned_investigator_id, assigned_investigator_name, incident_start_date, tags, evidence_count, integrity_alert_count, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialCases = [
    {
      id: 'case_cs_2026_042',
      case_number: 'CS-2026-042',
      title: 'Executive Phishing & OAuth Token Exfiltration',
      description: 'Targeted spear-phishing campaign directed at Finance C-suite. Malicious Microsoft 365 OAuth consent prompt granted unauthorized mailbox read.',
      type: 'Phishing Investigation',
      severity: 'High',
      status: 'Active',
      assigned_investigator_id: 'usr_marcus_vance',
      assigned_investigator_name: 'Marcus Vance, GCFA',
      incident_start_date: '2026-10-02T08:14:00Z',
      tags: JSON.stringify(['SpearPhishing', 'OAuth', 'M365', 'Exfiltration']),
      evidence_count: 1,
      integrity_alert_count: 0,
      created_at: '2026-10-02T10:00:00Z',
      updated_at: '2026-10-07T15:20:00Z',
    },
    {
      id: 'case_cs_2026_041',
      case_number: 'CS-2026-041',
      title: 'LockBit 3.0 Ransomware Containment & Triage',
      description: 'Ransomware deployment on hypervisor cluster vSphere-04. Volume shadow copies purged; lateral movement investigated.',
      type: 'Ransomware Incident',
      severity: 'Critical',
      status: 'Active',
      assigned_investigator_id: 'usr_marcus_vance',
      assigned_investigator_name: 'Marcus Vance, GCFA',
      incident_start_date: '2026-09-28T22:45:00Z',
      tags: JSON.stringify(['Ransomware', 'LockBit', 'ESXi']),
      evidence_count: 0,
      integrity_alert_count: 0,
      created_at: '2026-09-29T01:30:00Z',
      updated_at: '2026-10-06T19:10:00Z',
    },
  ];

  for (const c of initialCases) {
    insertCase.run(
      c.id, c.case_number, c.title, c.description, c.type, c.severity, c.status,
      c.assigned_investigator_id, c.assigned_investigator_name, c.incident_start_date,
      c.tags, c.evidence_count, c.integrity_alert_count, c.created_at, c.updated_at
    );
  }

  // Seed Audit Log
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, timestamp, user_id, user_name, user_role, action, resource_type, resource_id, resource_name, case_id, ip_address, device_info, result, severity, details, technical_identifier)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertAudit.run(
    'aud_init_01',
    new Date().toISOString(),
    'usr_sarah_lin',
    'Sarah Lin, CISSP',
    'ADMIN',
    'LOGIN',
    'SYSTEM',
    'sys_core',
    'ChainShield Enterprise Console',
    null,
    '127.0.0.1',
    'macOS / Node.js Backend Server',
    'SUCCESS',
    'LOW',
    'System initialized with persistent SQLite database engine.',
    null
  );

  // Seed Initial Evidence
  const insertEvidence = db.prepare(`
    INSERT INTO evidence (
      id, case_id, case_number, filename, original_filename, mime_type, size,
      evidence_type, sha256, current_sha256, is_tampered,
      encrypted_storage_reference, encryption_algorithm, encryption_iv, encryption_auth_tag,
      vault_file_path, uploaded_by, uploader_name, uploaded_at, last_verified_at,
      status, integrity_status, blockchain_anchor_id, metadata, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertEvidence.run(
    'evd_oauth_token_dump',
    'case_cs_2026_042',
    'CS-2026-042',
    'oauth_bearer_tokens_audit.json',
    'oauth_bearer_tokens_audit.json',
    'application/json',
    42890,
    'Authentication Log',
    '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    0,
    'vault://isolated-store.dfir.internal/encrypted/enc_oauth_tokens.aes256',
    'AES-256-GCM',
    '0x3a9f029c11847e66109988ff',
    'a98c772b109e201f99482716492048aa',
    'storage/vault/enc_oauth_tokens.aes256',
    'usr_marcus_vance',
    'Marcus Vance, GCFA',
    '2026-10-02T10:15:00Z',
    '2026-10-07T15:20:00Z',
    'VERIFIED',
    'VERIFIED',
    'anc_oauth_init',
    JSON.stringify({ source: 'M365 Unified Audit Log', collectionMethod: 'Graph API Export' }),
    '2026-10-02T10:15:00Z',
    '2026-10-07T15:20:00Z'
  );
}
