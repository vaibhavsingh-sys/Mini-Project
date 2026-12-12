import { Case, Evidence, AuditEvent, User, Report } from '../types';

const API_BASE = '/api';

export class ApiService {
  /**
   * Health Check
   */
  static async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(2000) });
      return res.ok;
    } catch {
      return false;
    }
  }

  // --- CASES ---
  static async getCases(): Promise<Case[]> {
    const res = await fetch(`${API_BASE}/cases`);
    if (!res.ok) throw new Error('Failed to fetch cases from backend');
    return res.json();
  }

  static async createCase(caseData: {
    title: string;
    description: string;
    type: Case['type'];
    severity: Case['severity'];
    assignedInvestigatorId: string;
    assignedInvestigatorName?: string;
    incidentStartDate: string;
    incidentEndDate?: string;
    tags: string[];
  }): Promise<Case> {
    const res = await fetch(`${API_BASE}/cases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(caseData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create case');
    }
    return res.json();
  }

  static async updateCaseStatus(caseId: string, status: Case['status']): Promise<void> {
    const res = await fetch(`${API_BASE}/cases/${caseId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update case status');
  }

  // --- EVIDENCE ---
  static async getEvidence(): Promise<Evidence[]> {
    const res = await fetch(`${API_BASE}/evidence`);
    if (!res.ok) throw new Error('Failed to fetch evidence from backend');
    return res.json();
  }

  static async uploadEvidence(formData: FormData): Promise<Evidence> {
    const res = await fetch(`${API_BASE}/evidence/upload`, {
      method: 'POST',
      body: formData, // multipart/form-data
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to upload evidence');
    }
    return res.json();
  }

  static async tamperEvidence(evidenceId: string): Promise<{ success: boolean; currentSha256: string }> {
    const res = await fetch(`${API_BASE}/evidence/${evidenceId}/tamper`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to tamper evidence on backend');
    return res.json();
  }

  static async restoreEvidence(evidenceId: string): Promise<{ success: boolean; currentSha256: string }> {
    const res = await fetch(`${API_BASE}/evidence/${evidenceId}/restore`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to restore evidence on backend');
    return res.json();
  }

  // --- AUDIT LOGS ---
  static async getAuditLogs(): Promise<AuditEvent[]> {
    const res = await fetch(`${API_BASE}/audit-logs`);
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  }

  // --- USERS ---
  static async getUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/users`);
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  }

  static async createUser(userData: any): Promise<User> {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    if (!res.ok) throw new Error('Failed to create user');
    return res.json();
  }

  static async updateUserRole(userId: string, role: string): Promise<void> {
    const res = await fetch(`${API_BASE}/users/${userId}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) throw new Error('Failed to update user role');
  }

  static async toggleUserStatus(userId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/users/${userId}/status`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error('Failed to toggle user status');
  }

  // --- REPORTS ---
  static async getReports(): Promise<Report[]> {
    const res = await fetch(`${API_BASE}/reports`);
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json();
  }

  static async createReport(reportData: any): Promise<Report> {
    const res = await fetch(`${API_BASE}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reportData),
    });
    if (!res.ok) throw new Error('Failed to create report');
    return res.json();
  }

  // --- BLOCKCHAIN SMART CONTRACT ---
  static async getBlockchainNetworkInfo(): Promise<any> {
    const res = await fetch(`${API_BASE}/blockchain/network`);
    if (!res.ok) throw new Error('Failed to fetch blockchain network status');
    return res.json();
  }

  static async anchorEvidenceOnChain(payload: {
    evidenceId: string;
    incidentId: string;
    sha256: string;
    uploader?: string;
  }): Promise<any> {
    const res = await fetch(`${API_BASE}/blockchain/anchor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to anchor evidence to blockchain');
    }
    return res.json();
  }

  static async verifyHashAgainstContract(payload: {
    evidenceId: string;
    currentSha256: string;
  }): Promise<{ isMatch: boolean; anchoredHash: string; currentHash: string; blockNumber: number; transactionHash: string }> {
    const res = await fetch(`${API_BASE}/blockchain/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to verify hash on blockchain');
    }
    return res.json();
  }

  static async getAnchorRecord(evidenceId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/blockchain/record/${evidenceId}`);
    if (!res.ok) throw new Error('Anchor record not found on blockchain');
    return res.json();
  }

  static async getAnchors(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/blockchain/anchors`);
    if (!res.ok) throw new Error('Failed to fetch blockchain anchors');
    return res.json();
  }
}
