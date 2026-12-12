export type UserRole = 'ADMIN' | 'INVESTIGATOR' | 'REVIEWER' | 'FORENSIC_ANALYST' | 'LEGAL_REVIEWER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'ACTIVE' | 'DEACTIVATED' | 'SUSPENDED';
  badgeNumber?: string;
  department: string;
  lastLogin: string;
  createdAt: string;
}

export type CaseSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type CaseStatus = 'Draft' | 'Active' | 'Under Review' | 'Integrity Alert' | 'Resolved' | 'Archived';
export type CaseType = 
  | 'Ransomware Incident' 
  | 'Phishing Investigation' 
  | 'Insider Threat' 
  | 'Credential Compromise' 
  | 'Data Exfiltration' 
  | 'Malware Analysis' 
  | 'Unauthorized Access';

export interface Case {
  id: string;
  caseNumber: string;
  title: string;
  description: string;
  type: CaseType;
  severity: CaseSeverity;
  status: CaseStatus;
  assignedInvestigatorId: string;
  assignedInvestigatorName: string;
  incidentStartDate: string;
  incidentEndDate?: string;
  tags: string[];
  evidenceCount: number;
  integrityAlertCount: number;
  createdAt: string;
  updatedAt: string;
}

export type EvidenceStatus = 'VERIFIED' | 'PENDING' | 'ANCHORING' | 'MISMATCH' | 'FAILED' | 'ARCHIVED';
export type EvidenceType = 
  | 'Log File' 
  | 'Memory Dump' 
  | 'Network Capture (PCAP)' 
  | 'Disk Image / Raw' 
  | 'Email Export (.eml)' 
  | 'Screenshot / Image' 
  | 'Document / Artifact' 
  | 'Executable / Binary' 
  | 'Configuration / JSON';

export interface EvidenceMetadata {
  source: string;
  collectionMethod: string;
  collectedBy: string;
  collectedAt: string;
  incidentId: string;
  location?: string;
  tags: string[];
  deviceHostname?: string;
  md5Fallback?: string;
  notes?: string;
}

export interface Evidence {
  id: string;
  caseId: string;
  caseNumber: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  evidenceType: EvidenceType;
  sha256: string;              // The original computed SHA-256
  currentSha256: string;       // Dynamic current re-hash (differs if simulated tamper)
  isTampered: boolean;         // Tamper simulation flag
  encryptedStorageReference: string; // Off-chain encrypted vault URI
  encryptionAlgorithm: 'AES-256-GCM';
  encryptionIv: string;
  uploadedBy: string;
  uploaderName: string;
  uploadedAt: string;
  lastVerifiedAt?: string;
  status: EvidenceStatus;
  integrityStatus: 'VERIFIED' | 'MISMATCH' | 'PENDING' | 'CORRUPTED';
  blockchainAnchorId?: string;
  metadata: EvidenceMetadata;
  createdAt: string;
  updatedAt: string;
}

export interface BlockchainAnchor {
  id: string;
  evidenceId: string;
  caseNumber: string;
  sha256: string;
  incidentId: string;
  timestamp: string;
  uploader: string;
  transactionHash: string;
  blockNumber: number;
  contractAddress: string;
  network: string;
  gasUsed: number;
  confirmations: number;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED';
}

export interface VerificationRecord {
  id: string;
  evidenceId: string;
  evidenceFilename: string;
  caseId: string;
  caseNumber: string;
  verifiedBy: string;
  verifierName: string;
  timestamp: string;
  currentHash: string;
  anchoredHash: string;
  result: 'MATCH' | 'MISMATCH';
  status: 'VERIFIED' | 'MISMATCH';
  blockNumber: number;
  transactionHash: string;
  details: string;
}

export type AuditAction = 
  | 'LOGIN'
  | 'LOGOUT'
  | 'CASE_CREATED'
  | 'CASE_UPDATED'
  | 'CASE_ARCHIVED'
  | 'EVIDENCE_UPLOADED'
  | 'HASH_GENERATED'
  | 'EVIDENCE_ENCRYPTED'
  | 'BLOCKCHAIN_ANCHORED'
  | 'EVIDENCE_VERIFIED'
  | 'INTEGRITY_MISMATCH'
  | 'EVIDENCE_VIEWED'
  | 'EVIDENCE_DOWNLOADED'
  | 'EVIDENCE_ARCHIVED'
  | 'EVIDENCE_TAMPERED'
  | 'EVIDENCE_RESTORED'
  | 'REPORT_GENERATED'
  | 'USER_CREATED'
  | 'ROLE_CHANGED'
  | 'SETTINGS_UPDATED';

export type AuditSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AuditEvent {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: AuditAction;
  resourceType: 'CASE' | 'EVIDENCE' | 'ANCHOR' | 'REPORT' | 'USER' | 'SYSTEM';
  resourceId: string;
  resourceName: string;
  caseId?: string;
  ipAddress: string;
  deviceInfo: string;
  result: 'SUCCESS' | 'FAILURE' | 'ALERT';
  severity: AuditSeverity;
  details: string;
  technicalIdentifier?: string; // e.g. tx hash or SHA-256
}

export type ReportType = 'EVIDENCE_INTEGRITY' | 'CHAIN_OF_CUSTODY' | 'CASE_SUMMARY' | 'AUDIT_LOG';

export interface Report {
  id: string;
  reportNumber: string;
  title: string;
  reportType: ReportType;
  caseId: string;
  caseNumber: string;
  generatedBy: string;
  generatorName: string;
  timestamp: string;
  summary: string;
  evidenceIds: string[];
  findings: string[];
  status: 'GENERATED' | 'EXPORTED' | 'FILED';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'CRITICAL_ALERT' | 'SUCCESS' | 'INFO' | 'WARNING';
  timestamp: string;
  read: boolean;
  link?: string;
  resourceId?: string;
}

export interface ServiceHealth {
  name: string;
  status: 'HEALTHY' | 'DEGRADED' | 'OFFLINE';
  latencyMs: number;
  uptime: string;
  details: string;
  lastChecked: string;
}

export interface SystemHealthState {
  api: ServiceHealth;
  database: ServiceHealth;
  storage: ServiceHealth;
  blockchainNode: ServiceHealth;
  smartContract: ServiceHealth;
  hashingService: ServiceHealth;
}
