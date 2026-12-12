import crypto from 'crypto';

// Master encryption key (256-bit / 32 bytes)
// In production, this is sourced from AWS KMS / HashiCorp Vault.
const MASTER_KEY = process.env.VAULT_MASTER_KEY
  ? Buffer.from(process.env.VAULT_MASTER_KEY, 'hex')
  : crypto.scryptSync('ChainShield-Master-KEK-2026-Enterprise-Key', 'dfir-vault-salt-7749', 32);

export interface EncryptionResult {
  encryptedBuffer: Buffer;
  algorithm: 'AES-256-GCM';
  iv: string; // Hex string (12 bytes)
  authTag: string; // Hex string (16 bytes)
  keyFingerprint: string;
}

export class ServerCryptoService {
  /**
   * Computes authentic cryptographic SHA-256 directly on a binary Buffer
   */
  static computeSHA256(data: Buffer): string {
    return crypto.createHash('sha256').update(data).digest('hex').toLowerCase();
  }

  /**
   * Encrypts evidence bytes using real AES-256-GCM
   */
  static encrypt(buffer: Buffer): EncryptionResult {
    // 96-bit IV recommended for AES-GCM
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', MASTER_KEY, iv);

    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const authTag = cipher.getAuthTag();

    const keyFingerprint = 'kms:cs-kek-' + crypto.createHash('sha256').update(MASTER_KEY).digest('hex').substring(0, 8).toUpperCase();

    return {
      encryptedBuffer: encrypted,
      algorithm: 'AES-256-GCM',
      iv: '0x' + iv.toString('hex'),
      authTag: authTag.toString('hex'),
      keyFingerprint,
    };
  }

  /**
   * Decrypts evidence bytes from AES-256-GCM cipher buffer
   */
  static decrypt(encryptedBuffer: Buffer, ivHex: string, authTagHex: string): Buffer {
    const cleanIv = ivHex.replace(/^0x/, '');
    const iv = Buffer.from(cleanIv, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', MASTER_KEY, iv);
    decipher.setAuthTag(authTag);

    return Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
  }
}
