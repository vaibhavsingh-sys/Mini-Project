-- ChainShield SQLite Database Schema

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  badge_number TEXT,
  department TEXT,
  last_login TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cases (
  id TEXT PRIMARY KEY,
  case_number TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL,
  severity TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active',
  assigned_investigator_id TEXT,
  assigned_investigator_name TEXT,
  incident_start_date TEXT NOT NULL,
  incident_end_date TEXT,
  tags TEXT, -- JSON array string
  evidence_count INTEGER DEFAULT 0,
  integrity_alert_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS evidence (
  id TEXT PRIMARY KEY,
  case_id TEXT NOT NULL,
  case_number TEXT NOT NULL,
  filename TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  evidence_type TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  current_sha256 TEXT NOT NULL,
  is_tampered INTEGER DEFAULT 0,
  encrypted_storage_reference TEXT NOT NULL,
  encryption_algorithm TEXT NOT NULL DEFAULT 'AES-256-GCM',
  encryption_iv TEXT NOT NULL,
  encryption_auth_tag TEXT,
  vault_file_path TEXT NOT NULL,
  uploaded_by TEXT NOT NULL,
  uploader_name TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  last_verified_at TEXT,
  status TEXT NOT NULL DEFAULT 'VERIFIED',
  integrity_status TEXT NOT NULL DEFAULT 'VERIFIED',
  blockchain_anchor_id TEXT,
  metadata TEXT, -- JSON object string
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (case_id) REFERENCES cases(id)
);

CREATE TABLE IF NOT EXISTS blockchain_anchors (
  id TEXT PRIMARY KEY,
  evidence_id TEXT NOT NULL,
  case_number TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  incident_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  uploader TEXT NOT NULL,
  transaction_hash TEXT NOT NULL,
  block_number INTEGER NOT NULL,
  contract_address TEXT NOT NULL,
  network TEXT NOT NULL,
  gas_used INTEGER NOT NULL,
  confirmations INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'CONFIRMED',
  FOREIGN KEY (evidence_id) REFERENCES evidence(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  resource_name TEXT NOT NULL,
  case_id TEXT,
  ip_address TEXT,
  device_info TEXT,
  result TEXT NOT NULL,
  severity TEXT NOT NULL,
  details TEXT NOT NULL,
  technical_identifier TEXT
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  report_number TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  report_type TEXT NOT NULL,
  case_id TEXT NOT NULL,
  case_number TEXT NOT NULL,
  generated_by TEXT NOT NULL,
  generator_name TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  summary TEXT NOT NULL,
  evidence_ids TEXT, -- JSON array
  findings TEXT, -- JSON array
  status TEXT NOT NULL DEFAULT 'GENERATED'
);
