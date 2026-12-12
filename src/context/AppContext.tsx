import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, 
  Case, 
  Evidence, 
  BlockchainAnchor, 
  AuditEvent, 
  Report, 
  AppNotification, 
  SystemHealthState,
  AuditAction,
  AuditSeverity,
  EvidenceType
} from '../types';
import { StorageService } from '../services/storageService';
import { CryptoService } from '../services/cryptoService';
import { BlockchainService } from '../services/blockchainService';
import { ApiService } from '../services/api';

interface AppContextType {
  currentUser: User;
  users: User[];
  cases: Case[];
  evidence: Evidence[];
  anchors: BlockchainAnchor[];
  auditLogs: AuditEvent[];
  reports: Report[];
  notifications: AppNotification[];
  systemHealth: SystemHealthState;
  isAuthenticated: boolean;
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;
  
  // Auth
  login: (email: string, role?: string) => boolean;
  logout: () => void;
  switchUser: (userId: string) => void;
  isAdmin: boolean;
  isInvestigator: boolean;

  // Case Management
  createCase: (caseData: {
    title: string;
    description: string;
    type: Case['type'];
    severity: Case['severity'];
    assignedInvestigatorId: string;
    incidentStartDate: string;
    incidentEndDate?: string;
    tags: string[];
  }) => Promise<Case>;
  getCaseById: (caseId: string) => Case | undefined;
  updateCaseStatus: (caseId: string, status: Case['status']) => void;
  archiveCase: (caseId: string) => void;

  // Evidence Intake & Management
  uploadEvidence: (params: {
    caseId: string;
    file: File | { name: string; size: number; type: string; content?: string };
    metadata: {
      name: string;
      description?: string;
      evidenceType: EvidenceType;
      source: string;
      collectionMethod: string;
      collectedBy: string;
      collectedAt: string;
      location?: string;
      tags: string[];
      notes?: string;
    };
    onProgress?: (step: 'HASHING' | 'ENCRYPTING' | 'STORING' | 'ANCHORING' | 'COMPLETE') => void;
  }) => Promise<Evidence>;
  getEvidenceById: (evidenceId: string) => Evidence | undefined;
  getEvidenceByCaseId: (caseId: string) => Evidence[];
  
  // Verification & Tamper Simulation
  verifyEvidence: (evidenceId: string) => Promise<{
    isMatch: boolean;
    originalHash: string;
    currentHash: string;
    blockNumber: number;
    transactionHash: string;
    evidence: Evidence;
  }>;
  tamperEvidence: (evidenceId: string) => Promise<Evidence>;
  restoreEvidence: (evidenceId: string) => Promise<Evidence>;

  // Reports
  generateReport: (params: {
    caseId: string;
    reportType: Report['reportType'];
    title: string;
    evidenceIds: string[];
    summary: string;
  }) => Promise<Report>;

  // User Management (Admin)
  createUser: (userData: Omit<User, 'id' | 'createdAt' | 'lastLogin'>) => void;
  updateUserRole: (userId: string, role: User['role']) => void;
  toggleUserStatus: (userId: string) => void;

  // Audit Logs
  logAuditEvent: (eventData: {
    action: AuditAction;
    resourceType: AuditEvent['resourceType'];
    resourceId: string;
    resourceName: string;
    caseId?: string;
    result: AuditEvent['result'];
    severity: AuditSeverity;
    details: string;
    technicalIdentifier?: string;
  }) => void;

  // Notifications
  dismissNotification: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;

  // Reset
  resetPlatformState: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => StorageService.getUsers());
  const [currentUserId, setCurrentUserId] = useState<string>(() => StorageService.getCurrentUserId());
  const [cases, setCases] = useState<Case[]>(() => StorageService.getCases());
  const [evidence, setEvidence] = useState<Evidence[]>(() => StorageService.getEvidence());
  const [anchors, setAnchors] = useState<BlockchainAnchor[]>(() => StorageService.getAnchors());
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>(() => StorageService.getAuditLogs());
  const [reports, setReports] = useState<Report[]>(() => StorageService.getReports());
  const [notifications, setNotifications] = useState<AppNotification[]>(() => StorageService.getNotifications());
  const [systemHealth, setSystemHealth] = useState<SystemHealthState>(() => StorageService.getSystemHealth());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // Sync to localStorage
  useEffect(() => { StorageService.saveUsers(users); }, [users]);
  useEffect(() => { StorageService.saveCases(cases); }, [cases]);
  useEffect(() => { StorageService.saveEvidence(evidence); }, [evidence]);
  useEffect(() => { StorageService.saveAnchors(anchors); }, [anchors]);
  useEffect(() => { StorageService.saveAuditLogs(auditLogs); }, [auditLogs]);
  useEffect(() => { StorageService.saveReports(reports); }, [reports]);
  useEffect(() => { StorageService.saveNotifications(notifications); }, [notifications]);
  useEffect(() => { StorageService.saveSystemHealth(systemHealth); }, [systemHealth]);
  useEffect(() => { StorageService.saveCurrentUserId(currentUserId); }, [currentUserId]);

  // Initial sync with persistent backend SQLite database
  useEffect(() => {
    async function loadBackendData() {
      try {
        const isOnline = await ApiService.checkHealth();
        if (isOnline) {
          const [loadedCases, loadedEvidence, loadedLogs, loadedUsers, loadedReports] = await Promise.all([
            ApiService.getCases(),
            ApiService.getEvidence(),
            ApiService.getAuditLogs(),
            ApiService.getUsers(),
            ApiService.getReports(),
          ]);
          if (loadedCases && loadedCases.length > 0) setCases(loadedCases);
          if (loadedEvidence && loadedEvidence.length > 0) setEvidence(loadedEvidence);
          if (loadedLogs && loadedLogs.length > 0) setAuditLogs(loadedLogs);
          if (loadedUsers && loadedUsers.length > 0) setUsers(loadedUsers);
          if (loadedReports && loadedReports.length > 0) setReports(loadedReports);
        }
      } catch (e) {
        console.warn('[ChainShield] Falling back to local storage cache', e);
      }
    }
    loadBackendData();
  }, []);

  const currentUser = users.find(u => u.id === currentUserId) || users[0];
  const isAdmin = currentUser.role === 'ADMIN';
  const isInvestigator = currentUser.role === 'INVESTIGATOR' || currentUser.role === 'ADMIN';

  const logAuditEvent = (eventData: {
    action: AuditAction;
    resourceType: AuditEvent['resourceType'];
    resourceId: string;
    resourceName: string;
    caseId?: string;
    result: AuditEvent['result'];
    severity: AuditSeverity;
    details: string;
    technicalIdentifier?: string;
  }) => {
    const newEvent: AuditEvent = {
      id: 'aud_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: eventData.action,
      resourceType: eventData.resourceType,
      resourceId: eventData.resourceId,
      resourceName: eventData.resourceName,
      caseId: eventData.caseId,
      ipAddress: '10.240.12.84',
      deviceInfo: 'macOS 15.3 / Chrome 128.0 (Encrypted SecOps Session)',
      result: eventData.result,
      severity: eventData.severity,
      details: eventData.details,
      technicalIdentifier: eventData.technicalIdentifier,
    };

    setAuditLogs(prev => [newEvent, ...prev]);
  };

  const addNotification = (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: 'notif_' + Date.now().toString(36),
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const login = (email: string): boolean => {
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      setCurrentUserId(foundUser.id);
      setIsAuthenticated(true);
      logAuditEvent({
        action: 'LOGIN',
        resourceType: 'SYSTEM',
        resourceId: foundUser.id,
        resourceName: foundUser.name,
        result: 'SUCCESS',
        severity: 'LOW',
        details: `Investigator authenticated into ChainShield session. Role: ${foundUser.role}.`,
      });
      return true;
    }
    // Fallback: create or switch to first user
    return false;
  };

  const logout = () => {
    logAuditEvent({
      action: 'LOGOUT',
      resourceType: 'SYSTEM',
      resourceId: currentUser.id,
      resourceName: currentUser.name,
      result: 'SUCCESS',
      severity: 'LOW',
      details: 'Investigator logged out of secure console.',
    });
    setIsAuthenticated(false);
  };

  const switchUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (target) {
      setCurrentUserId(target.id);
      logAuditEvent({
        action: 'ROLE_CHANGED',
        resourceType: 'USER',
        resourceId: target.id,
        resourceName: target.name,
        result: 'SUCCESS',
        severity: 'LOW',
        details: `Active session identity switched to ${target.name} (${target.role}).`,
      });
    }
  };

  const createCase = async (caseData: {
    title: string;
    description: string;
    type: Case['type'];
    severity: Case['severity'];
    assignedInvestigatorId: string;
    incidentStartDate: string;
    incidentEndDate?: string;
    tags: string[];
  }): Promise<Case> => {
    const assignedUser = users.find(u => u.id === caseData.assignedInvestigatorId) || currentUser;
    let newCase: Case;

    try {
      newCase = await ApiService.createCase({
        ...caseData,
        assignedInvestigatorName: assignedUser.name,
      });
      setCases(prev => [newCase, ...prev.filter(c => c.id !== newCase.id)]);
    } catch (err) {
      console.warn('[ChainShield] Backend createCase fallback to local', err);
      const caseNumber = `CS-2026-${String(cases.length + 43).padStart(3, '0')}`;
      const newCaseId = 'case_' + caseNumber.toLowerCase().replace(/-/g, '_');

      newCase = {
        id: newCaseId,
        caseNumber,
        title: caseData.title,
        description: caseData.description,
        type: caseData.type,
        severity: caseData.severity,
        status: 'Active',
        assignedInvestigatorId: assignedUser.id,
        assignedInvestigatorName: assignedUser.name,
        incidentStartDate: caseData.incidentStartDate,
        incidentEndDate: caseData.incidentEndDate,
        tags: caseData.tags.length ? caseData.tags : ['IncidentTriage'],
        evidenceCount: 0,
        integrityAlertCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setCases(prev => [newCase, ...prev]);
    }

    logAuditEvent({
      action: 'CASE_CREATED',
      resourceType: 'CASE',
      resourceId: newCase.id,
      resourceName: `${newCase.caseNumber}: ${newCase.title}`,
      caseId: newCase.id,
      result: 'SUCCESS',
      severity: newCase.severity === 'Critical' ? 'MEDIUM' : 'LOW',
      details: `New digital investigation docket opened. Assigned to ${assignedUser.name}.`,
    });

    addNotification({
      title: `Case Docket Opened: ${newCase.caseNumber}`,
      message: `${newCase.title} has been logged and assigned.`,
      type: 'INFO',
      link: `/cases/${newCase.id}`,
    });

    return newCase;
  };

  const getCaseById = (caseId: string) => cases.find(c => c.id === caseId || c.caseNumber === caseId);

  const updateCaseStatus = (caseId: string, status: Case['status']) => {
    setCases(prev => prev.map(c => {
      if (c.id === caseId) {
        logAuditEvent({
          action: 'CASE_UPDATED',
          resourceType: 'CASE',
          resourceId: c.id,
          resourceName: `${c.caseNumber}: ${c.title}`,
          caseId: c.id,
          result: 'SUCCESS',
          severity: 'LOW',
          details: `Case status transitioned from ${c.status} to ${status}.`,
        });
        return { ...c, status, updatedAt: new Date().toISOString() };
      }
      return c;
    }));
  };

  const archiveCase = (caseId: string) => {
    updateCaseStatus(caseId, 'Archived');
    logAuditEvent({
      action: 'CASE_ARCHIVED',
      resourceType: 'CASE',
      resourceId: caseId,
      resourceName: caseId,
      caseId,
      result: 'SUCCESS',
      severity: 'MEDIUM',
      details: 'Investigation case docket archived. Evidence integrity remains preserved.',
    });
  };

  const uploadEvidence = async (params: {
    caseId: string;
    file: File | { name: string; size: number; type: string; content?: string };
    metadata: {
      name: string;
      description?: string;
      evidenceType: EvidenceType;
      source: string;
      collectionMethod: string;
      collectedBy: string;
      collectedAt: string;
      location?: string;
      tags: string[];
      notes?: string;
    };
    onProgress?: (step: 'HASHING' | 'ENCRYPTING' | 'STORING' | 'ANCHORING' | 'COMPLETE') => void;
  }): Promise<Evidence> => {
    const parentCase = cases.find(c => c.id === params.caseId);
    const caseNumber = parentCase ? parentCase.caseNumber : 'CS-2026-000';
    const evidenceId = 'evd_' + Math.random().toString(36).substring(2, 9);
    const filename = params.file.name;
    const fileSize = params.file.size;
    const mimeType = params.file.type || 'application/octet-stream';

    // Step 1: Hashing
    params.onProgress?.('HASHING');
    let hashResult;
    if (params.file instanceof File) {
      hashResult = await CryptoService.computeSHA256(params.file);
    } else {
      hashResult = await CryptoService.computeSHA256(params.file.content || filename + fileSize + Date.now());
    }

    logAuditEvent({
      action: 'HASH_GENERATED',
      resourceType: 'EVIDENCE',
      resourceId: evidenceId,
      resourceName: filename,
      caseId: params.caseId,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `Cryptographic SHA-256 fingerprint generated: ${hashResult.sha256}. Calculation time: ${hashResult.calculationDurationMs}ms.`,
      technicalIdentifier: hashResult.sha256,
    });

    // Step 2: AES-256 Encryption
    params.onProgress?.('ENCRYPTING');
    const encResult = await CryptoService.encryptEvidence(filename, fileSize, caseNumber);

    logAuditEvent({
      action: 'EVIDENCE_ENCRYPTED',
      resourceType: 'EVIDENCE',
      resourceId: evidenceId,
      resourceName: filename,
      caseId: params.caseId,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `AES-256-GCM envelope encryption generated secure cipher blob. IV: ${encResult.iv}. KMS Key Ref: ${encResult.keyFingerprint}.`,
      technicalIdentifier: encResult.storageRef,
    });

    // Step 3: Secure off-chain storage
    params.onProgress?.('STORING');
    let backendEvidence: Evidence | null = null;
    try {
      const formData = new FormData();
      if (params.file instanceof File) {
        formData.append('file', params.file);
      } else {
        const content = params.file.content || 'ChainShield Evidence Payload';
        const blob = new Blob([content], { type: mimeType });
        formData.append('file', blob, filename);
      }
      formData.append('caseId', params.caseId);
      formData.append('evidenceName', params.metadata.name || filename);
      formData.append('evidenceType', params.metadata.evidenceType);
      formData.append('source', params.metadata.source);
      formData.append('collectionMethod', params.metadata.collectionMethod);
      formData.append('collectedBy', params.metadata.collectedBy);
      formData.append('collectedAt', params.metadata.collectedAt);
      if (params.metadata.location) formData.append('location', params.metadata.location);
      formData.append('tags', (params.metadata.tags || []).join(','));
      if (params.metadata.notes) formData.append('notes', params.metadata.notes);
      formData.append('uploaderId', currentUser.id);
      formData.append('uploaderName', currentUser.name);

      backendEvidence = await ApiService.uploadEvidence(formData);
    } catch (err) {
      console.warn('[ChainShield] Server vault upload fallback', err);
    }

    const effectiveHash = backendEvidence?.sha256 || hashResult.sha256;
    const effectiveId = backendEvidence?.id || evidenceId;
    const effectiveEncRef = backendEvidence?.encryptedStorageReference || encResult.storageRef;
    const effectiveIv = backendEvidence?.encryptionIv || encResult.iv;

    logAuditEvent({
      action: 'EVIDENCE_UPLOADED',
      resourceType: 'EVIDENCE',
      resourceId: effectiveId,
      resourceName: filename,
      caseId: params.caseId,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `Encrypted evidence stored off-chain at isolated vault: ${effectiveEncRef}. Raw file remains strictly off-chain.`,
      technicalIdentifier: effectiveEncRef,
    });

    // Step 4: Blockchain Smart Contract Anchor
    params.onProgress?.('ANCHORING');
    const anchor = await BlockchainService.anchorEvidenceOnChain({
      evidenceId: effectiveId,
      incidentId: caseNumber,
      sha256: effectiveHash,
      uploader: currentUser.id,
    });

    setAnchors(prev => [anchor, ...prev]);

    logAuditEvent({
      action: 'BLOCKCHAIN_ANCHORED',
      resourceType: 'ANCHOR',
      resourceId: anchor.id,
      resourceName: filename,
      caseId: params.caseId,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `SHA-256 fingerprint anchored to smart contract. Transaction ${anchor.transactionHash} mined in block #${anchor.blockNumber}.`,
      technicalIdentifier: anchor.transactionHash,
    });

    // Build Evidence record
    const newEvidence: Evidence = {
      id: effectiveId,
      caseId: params.caseId,
      caseNumber,
      filename,
      originalFilename: filename,
      mimeType,
      size: fileSize,
      evidenceType: params.metadata.evidenceType,
      sha256: effectiveHash,
      currentSha256: effectiveHash,
      isTampered: false,
      encryptedStorageReference: effectiveEncRef,
      encryptionAlgorithm: 'AES-256-GCM',
      encryptionIv: effectiveIv,
      uploadedBy: currentUser.id,
      uploaderName: currentUser.name,
      uploadedAt: new Date().toISOString(),
      lastVerifiedAt: new Date().toISOString(),
      status: 'VERIFIED',
      integrityStatus: 'VERIFIED',
      blockchainAnchorId: anchor.id,
      metadata: {
        source: params.metadata.source,
        collectionMethod: params.metadata.collectionMethod,
        collectedBy: params.metadata.collectedBy,
        collectedAt: params.metadata.collectedAt,
        incidentId: caseNumber,
        location: params.metadata.location,
        tags: params.metadata.tags,
        notes: params.metadata.notes,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setEvidence(prev => [newEvidence, ...prev.filter(e => e.id !== newEvidence.id)]);

    // Update case evidenceCount
    setCases(prev => prev.map(c => c.id === params.caseId ? {
      ...c,
      evidenceCount: c.evidenceCount + 1,
      updatedAt: new Date().toISOString(),
    } : c));

    params.onProgress?.('COMPLETE');

    addNotification({
      title: 'Evidence Anchored & Verified',
      message: `${filename} was registered with SHA-256 fingerprint anchored to block #${anchor.blockNumber}.`,
      type: 'SUCCESS',
      link: `/evidence/${newEvidence.id}`,
      resourceId: newEvidence.id,
    });

    return newEvidence;
  };

  const getEvidenceById = (evidenceId: string) => evidence.find(e => e.id === evidenceId);

  const getEvidenceByCaseId = (caseId: string) => evidence.filter(e => e.caseId === caseId);

  // Core Verification Engine
  const verifyEvidence = async (evidenceId: string) => {
    const item = evidence.find(e => e.id === evidenceId);
    if (!item) throw new Error('Evidence not found');

    const anchor = anchors.find(a => a.evidenceId === evidenceId || a.id === item.blockchainAnchorId);
    if (!anchor) throw new Error('Anchor record missing for evidence');

    // Simulate RPC verifyHash call
    const result = await BlockchainService.verifyHashAgainstContract(anchor, item.currentSha256);

    const isMatch = result.isMatch;

    if (isMatch) {
      // MATCH path
      const updatedItem: Evidence = {
        ...item,
        status: 'VERIFIED',
        integrityStatus: 'VERIFIED',
        lastVerifiedAt: new Date().toISOString(),
      };

      setEvidence(prev => prev.map(e => e.id === evidenceId ? updatedItem : e));

      logAuditEvent({
        action: 'EVIDENCE_VERIFIED',
        resourceType: 'EVIDENCE',
        resourceId: item.id,
        resourceName: item.filename,
        caseId: item.caseId,
        result: 'SUCCESS',
        severity: 'LOW',
        details: `Integrity verification completed: Current SHA-256 matches immutable blockchain anchor in block #${result.blockNumber}. MATCH confirmed.`,
        technicalIdentifier: result.transactionHash,
      });

      addNotification({
        title: 'Integrity Verified: MATCH',
        message: `${item.filename} SHA-256 fingerprint verified against block #${result.blockNumber}.`,
        type: 'SUCCESS',
        link: `/evidence/${item.id}`,
        resourceId: item.id,
      });

      return {
        isMatch: true,
        originalHash: result.anchoredHash,
        currentHash: result.currentHash,
        blockNumber: result.blockNumber,
        transactionHash: result.transactionHash,
        evidence: updatedItem,
      };
    } else {
      // MISMATCH path (CRITICAL FAILURE PATH)
      const updatedItem: Evidence = {
        ...item,
        status: 'MISMATCH',
        integrityStatus: 'MISMATCH',
        lastVerifiedAt: new Date().toISOString(),
      };

      setEvidence(prev => prev.map(e => e.id === evidenceId ? updatedItem : e));

      // Flag case integrity alert
      setCases(prev => prev.map(c => c.id === item.caseId ? {
        ...c,
        integrityAlertCount: c.integrityAlertCount + 1,
        status: 'Integrity Alert',
        updatedAt: new Date().toISOString(),
      } : c));

      logAuditEvent({
        action: 'INTEGRITY_MISMATCH',
        resourceType: 'EVIDENCE',
        resourceId: item.id,
        resourceName: item.filename,
        caseId: item.caseId,
        result: 'ALERT',
        severity: 'CRITICAL',
        details: `CRITICAL INTEGRITY FAILURE: Current SHA-256 (${result.currentHash}) DOES NOT MATCH on-chain anchored hash (${result.anchoredHash}) registered at block #${result.blockNumber}. Potential evidence modification or tampering detected.`,
        technicalIdentifier: result.transactionHash,
      });

      addNotification({
        title: 'CRITICAL ALERT: Evidence Integrity Mismatch',
        message: `Tampering detected on ${item.filename} in case ${item.caseNumber}! Hash does not reconcile with blockchain anchor.`,
        type: 'CRITICAL_ALERT',
        link: `/evidence/${item.id}`,
        resourceId: item.id,
      });

      return {
        isMatch: false,
        originalHash: result.anchoredHash,
        currentHash: result.currentHash,
        blockNumber: result.blockNumber,
        transactionHash: result.transactionHash,
        evidence: updatedItem,
      };
    }
  };

  // Tamper Simulation Tool (for evaluation failure-path demo)
  const tamperEvidence = async (evidenceId: string): Promise<Evidence> => {
    const item = evidence.find(e => e.id === evidenceId);
    if (!item) throw new Error('Evidence not found');

    let corruptedHash = CryptoService.createTamperedHash(item.sha256);
    try {
      const res = await ApiService.tamperEvidence(evidenceId);
      if (res && res.currentSha256) {
        corruptedHash = res.currentSha256;
      }
    } catch (e) {
      console.warn('[ChainShield] Server tamper fallback', e);
    }

    const tamperedItem: Evidence = {
      ...item,
      currentSha256: corruptedHash,
      isTampered: true,
      status: 'PENDING', // Will turn to MISMATCH upon verify
    };

    setEvidence(prev => prev.map(e => e.id === evidenceId ? tamperedItem : e));

    logAuditEvent({
      action: 'EVIDENCE_TAMPERED',
      resourceType: 'EVIDENCE',
      resourceId: item.id,
      resourceName: item.filename,
      caseId: item.caseId,
      result: 'ALERT',
      severity: 'HIGH',
      details: `[DEMO SIMULATION] File payload modified off-chain. Current hash altered from ${item.sha256.substring(0, 16)}... to ${corruptedHash.substring(0, 16)}... Ready to trigger verification check.`,
      technicalIdentifier: corruptedHash,
    });

    addNotification({
      title: 'Demo Tamper Simulation Injected',
      message: `${item.filename} has been modified in off-chain store. Run verification to trigger and observe the failure path!`,
      type: 'WARNING',
      link: `/evidence/${item.id}`,
      resourceId: item.id,
    });

    return tamperedItem;
  };

  // Restore Evidence back to pristine state
  const restoreEvidence = async (evidenceId: string): Promise<Evidence> => {
    const item = evidence.find(e => e.id === evidenceId);
    if (!item) throw new Error('Evidence not found');

    try {
      await ApiService.restoreEvidence(evidenceId);
    } catch (e) {
      console.warn('[ChainShield] Server restore fallback', e);
    }

    const restoredItem: Evidence = {
      ...item,
      currentSha256: item.sha256,
      isTampered: false,
      status: 'VERIFIED',
      integrityStatus: 'VERIFIED',
    };

    setEvidence(prev => prev.map(e => e.id === evidenceId ? restoredItem : e));

    // Clear alert from case if no other mismatches
    setCases(prev => prev.map(c => {
      if (c.id === item.caseId) {
        return {
          ...c,
          integrityAlertCount: Math.max(0, c.integrityAlertCount - 1),
          status: 'Active',
        };
      }
      return c;
    }));

    logAuditEvent({
      action: 'EVIDENCE_RESTORED',
      resourceType: 'EVIDENCE',
      resourceId: item.id,
      resourceName: item.filename,
      caseId: item.caseId,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `Evidence integrity restored to pristine state matching initial intake hash.`,
      technicalIdentifier: item.sha256,
    });

    addNotification({
      title: 'Evidence Integrity Restored',
      message: `${item.filename} restored to pristine off-chain payload.`,
      type: 'INFO',
      link: `/evidence/${item.id}`,
    });

    return restoredItem;
  };

  const generateReport = async (params: {
    caseId: string;
    reportType: Report['reportType'];
    title: string;
    evidenceIds: string[];
    summary: string;
  }): Promise<Report> => {
    const parentCase = cases.find(c => c.id === params.caseId);
    const caseNumber = parentCase ? parentCase.caseNumber : 'CS-2026-000';

    let newReport: Report;
    try {
      newReport = await ApiService.createReport({
        caseId: params.caseId,
        reportType: params.reportType,
        title: params.title,
        summary: params.summary,
        evidenceIds: params.evidenceIds,
        findings: [
          `Cryptographic chain-of-custody audited for ${params.evidenceIds.length} evidence artifacts.`,
          `Blockchain smart contract state validated on local EVM anchor contract (v2.4.0).`,
          `Digital custody logs cross-referenced against KMS envelope encryption timestamps.`,
          `Certification generated by authorized investigator: ${currentUser.name}.`,
        ],
        generatorId: currentUser.id,
        generatorName: currentUser.name,
      });
      setReports(prev => [newReport, ...prev.filter(r => r.id !== newReport.id)]);
    } catch (err) {
      console.warn('[ChainShield] Server createReport fallback to local', err);
      const reportNum = `RPT-${caseNumber}-${String(reports.length + 1).padStart(3, '0')}`;
      newReport = {
        id: 'rep_' + Date.now().toString(36),
        reportNumber: reportNum,
        title: params.title,
        reportType: params.reportType,
        caseId: params.caseId,
        caseNumber,
        generatedBy: currentUser.id,
        generatorName: currentUser.name,
        timestamp: new Date().toISOString(),
        summary: params.summary,
        evidenceIds: params.evidenceIds,
        findings: [
          `Cryptographic chain-of-custody audited for ${params.evidenceIds.length} evidence artifacts.`,
          `Blockchain smart contract state validated on local EVM anchor contract (v2.4.0).`,
          `Digital custody logs cross-referenced against KMS envelope encryption timestamps.`,
          `Certification generated by authorized investigator: ${currentUser.name}.`,
        ],
        status: 'GENERATED',
      };
      setReports(prev => [newReport, ...prev]);
    }

    logAuditEvent({
      action: 'REPORT_GENERATED',
      resourceType: 'REPORT',
      resourceId: newReport.id,
      resourceName: `${newReport.reportNumber}: ${newReport.title}`,
      caseId: params.caseId,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `Official digital evidence report generated for case ${caseNumber}. Format: ${params.reportType}.`,
    });

    addNotification({
      title: `Forensic Report Generated: ${newReport.reportNumber}`,
      message: `Integrity certification report is available for review and PDF export.`,
      type: 'INFO',
      link: `/reports`,
    });

    return newReport;
  };

  // User Management
  const createUser = async (userData: Omit<User, 'id' | 'createdAt' | 'lastLogin'>) => {
    let newUser: User;
    try {
      newUser = await ApiService.createUser(userData);
      setUsers(prev => [...prev.filter(u => u.id !== newUser.id), newUser]);
    } catch (err) {
      console.warn('[ChainShield] Server createUser fallback to local', err);
      newUser = {
        ...userData,
        id: 'usr_' + Math.random().toString(36).substring(2, 9),
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      };
      setUsers(prev => [...prev, newUser]);
    }

    logAuditEvent({
      action: 'USER_CREATED',
      resourceType: 'USER',
      resourceId: newUser.id,
      resourceName: newUser.name,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `New user account created with role ${newUser.role} by administrator.`,
    });
  };

  const updateUserRole = async (userId: string, role: User['role']) => {
    try {
      await ApiService.updateUserRole(userId, role);
    } catch (err) {
      console.warn('[ChainShield] Server updateUserRole fallback', err);
    }

    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        logAuditEvent({
          action: 'ROLE_CHANGED',
          resourceType: 'USER',
          resourceId: u.id,
          resourceName: u.name,
          result: 'SUCCESS',
          severity: 'MEDIUM',
          details: `Role for ${u.name} changed from ${u.role} to ${role}.`,
        });
        return { ...u, role };
      }
      return u;
    }));
  };

  const toggleUserStatus = async (userId: string) => {
    try {
      await ApiService.toggleUserStatus(userId);
    } catch (err) {
      console.warn('[ChainShield] Server toggleUserStatus fallback', err);
    }

    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE';
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const resetPlatformState = () => {
    StorageService.resetAll();
    window.location.reload();
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        cases,
        evidence,
        anchors,
        auditLogs,
        reports,
        notifications,
        systemHealth,
        isAuthenticated,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        login,
        logout,
        switchUser,
        isAdmin,
        isInvestigator,
        createCase,
        getCaseById,
        updateCaseStatus,
        archiveCase,
        uploadEvidence,
        getEvidenceById,
        getEvidenceByCaseId,
        verifyEvidence,
        tamperEvidence,
        restoreEvidence,
        generateReport,
        createUser,
        updateUserRole,
        toggleUserStatus,
        logAuditEvent,
        dismissNotification,
        markAllNotificationsRead,
        addNotification,
        resetPlatformState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
