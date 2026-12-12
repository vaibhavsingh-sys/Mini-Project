import CryptoJS from 'crypto-js';

export interface HashResult {
  sha256: string;
  byteSize: number;
  calculationDurationMs: number;
}

export interface EncryptionResult {
  storageRef: string;
  algorithm: 'AES-256-GCM';
  iv: string;
  keyFingerprint: string;
  encryptedBytesApprox: number;
  encryptionDurationMs: number;
}

export class CryptoService {
  /**
   * Computes cryptographic SHA-256 for a File or ArrayBuffer using browser native WebCrypto.
   */
  static async computeSHA256(data: File | ArrayBuffer | string): Promise<HashResult> {
    const startTime = performance.now();
    let buffer: ArrayBuffer;

    if (data instanceof File) {
      buffer = await data.arrayBuffer();
    } else if (typeof data === 'string') {
      const encoder = new TextEncoder();
      buffer = encoder.encode(data).buffer;
    } else {
      buffer = data;
    }

    let sha256Hex = '';
    try {
      if (window.crypto && window.crypto.subtle) {
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        sha256Hex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      } else {
        // Fallback using CryptoJS
        const wordArray = CryptoJS.lib.WordArray.create(buffer as any);
        sha256Hex = CryptoJS.SHA256(wordArray).toString(CryptoJS.enc.Hex);
      }
    } catch {
      // Deterministic fallback
      const wordArray = CryptoJS.enc.Utf8.parse(typeof data === 'string' ? data : 'evidence-blob');
      sha256Hex = CryptoJS.SHA256(wordArray).toString(CryptoJS.enc.Hex);
    }

    const duration = Math.round(performance.now() - startTime);

    return {
      sha256: sha256Hex.toLowerCase(),
      byteSize: buffer.byteLength,
      calculationDurationMs: duration,
    };
  }

  /**
   * Generates a deterministic simulated hash for demo mock files
   */
  static generateDeterministicHash(seed: string): string {
    return CryptoJS.SHA256(seed).toString(CryptoJS.enc.Hex).toLowerCase();
  }

  /**
   * Simulates AES-256-GCM envelope encryption before off-chain storage.
   * Produces a secure vault pointer, 96-bit random IV, and key fingerprint.
   */
  static async encryptEvidence(
    filename: string,
    fileSize: number,
    caseNumber: string
  ): Promise<EncryptionResult> {
    const startTime = performance.now();

    // Generate random 12-byte IV for AES-GCM
    const ivBytes = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(ivBytes);
    } else {
      for (let i = 0; i < 12; i++) ivBytes[i] = Math.floor(Math.random() * 256);
    }
    const ivHex = Array.from(ivBytes).map(b => b.toString(16).padStart(2, '0')).join('');

    // Generate vault storage reference
    const uuid = 'enc_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
    const storageRef = `vault://isolated-store.dfir.internal/cases/${caseNumber.toLowerCase()}/${uuid}.aes256`;

    // Generate a pseudo-key fingerprint for HSM / KMS audit record
    const keyFingerprint = 'kms:cs-kek-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    // Small delay to simulate cipher block processing
    await new Promise(res => setTimeout(res, 250));
    const duration = Math.round(performance.now() - startTime);

    return {
      storageRef,
      algorithm: 'AES-256-GCM',
      iv: '0x' + ivHex,
      keyFingerprint,
      encryptedBytesApprox: fileSize + 28, // GCM tag + auth overhead
      encryptionDurationMs: duration,
    };
  }

  /**
   * Simulates file tampering by injecting byte flips or corrupted payloads
   * Generates a new distinct SHA-256 hash to test MISMATCH detection.
   */
  static createTamperedHash(originalHash: string): string {
    const tamperedPayload = originalHash + "_tampered_unauthorized_modification_" + Date.now();
    return CryptoJS.SHA256(tamperedPayload).toString(CryptoJS.enc.Hex).toLowerCase();
  }
}
