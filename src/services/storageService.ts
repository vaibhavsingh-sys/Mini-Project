import { 
  User, 
  Case, 
  Evidence, 
  BlockchainAnchor, 
  AuditEvent, 
  Report, 
  AppNotification, 
  SystemHealthState 
} from '../types';
import { 
  INITIAL_USERS, 
  INITIAL_CASES, 
  INITIAL_EVIDENCE, 
  INITIAL_ANCHORS, 
  INITIAL_AUDIT_EVENTS, 
  INITIAL_REPORTS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_SYSTEM_HEALTH 
} from './seedData';

const KEYS = {
  USERS: 'chainshield_users',
  CASES: 'chainshield_cases',
  EVIDENCE: 'chainshield_evidence',
  ANCHORS: 'chainshield_anchors',
  AUDIT: 'chainshield_audit_logs',
  REPORTS: 'chainshield_reports',
  NOTIFICATIONS: 'chainshield_notifications',
  CURRENT_USER_ID: 'chainshield_current_user_id',
  SYSTEM_HEALTH: 'chainshield_system_health',
};

export class StorageService {
  private static getItem<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return defaultValue;
      return JSON.parse(data) as T;
    } catch (err) {
      console.warn(`[ChainShield Storage] Error reading ${key}`, err);
      return defaultValue;
    }
  }

  private static setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`[ChainShield Storage] Error writing ${key}`, err);
    }
  }

  static getUsers(): User[] {
    return this.getItem<User[]>(KEYS.USERS, INITIAL_USERS);
  }

  static saveUsers(users: User[]): void {
    this.setItem(KEYS.USERS, users);
  }

  static getCases(): Case[] {
    return this.getItem<Case[]>(KEYS.CASES, INITIAL_CASES);
  }

  static saveCases(cases: Case[]): void {
    this.setItem(KEYS.CASES, cases);
  }

  static getEvidence(): Evidence[] {
    return this.getItem<Evidence[]>(KEYS.EVIDENCE, INITIAL_EVIDENCE);
  }

  static saveEvidence(evidence: Evidence[]): void {
    this.setItem(KEYS.EVIDENCE, evidence);
  }

  static getAnchors(): BlockchainAnchor[] {
    return this.getItem<BlockchainAnchor[]>(KEYS.ANCHORS, INITIAL_ANCHORS);
  }

  static saveAnchors(anchors: BlockchainAnchor[]): void {
    this.setItem(KEYS.ANCHORS, anchors);
  }

  static getAuditLogs(): AuditEvent[] {
    return this.getItem<AuditEvent[]>(KEYS.AUDIT, INITIAL_AUDIT_EVENTS);
  }

  static saveAuditLogs(logs: AuditEvent[]): void {
    this.setItem(KEYS.AUDIT, logs);
  }

  static getReports(): Report[] {
    return this.getItem<Report[]>(KEYS.REPORTS, INITIAL_REPORTS);
  }

  static saveReports(reports: Report[]): void {
    this.setItem(KEYS.REPORTS, reports);
  }

  static getNotifications(): AppNotification[] {
    return this.getItem<AppNotification[]>(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  }

  static saveNotifications(notifications: AppNotification[]): void {
    this.setItem(KEYS.NOTIFICATIONS, notifications);
  }

  static getCurrentUserId(): string {
    return this.getItem<string>(KEYS.CURRENT_USER_ID, 'usr_marcus_vance');
  }

  static saveCurrentUserId(id: string): void {
    this.setItem(KEYS.CURRENT_USER_ID, id);
  }

  static getSystemHealth(): SystemHealthState {
    return this.getItem<SystemHealthState>(KEYS.SYSTEM_HEALTH, INITIAL_SYSTEM_HEALTH);
  }

  static saveSystemHealth(health: SystemHealthState): void {
    this.setItem(KEYS.SYSTEM_HEALTH, health);
  }

  static resetAll(): void {
    try {
      Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    } catch (e) {
      console.error(e);
    }
  }
}
