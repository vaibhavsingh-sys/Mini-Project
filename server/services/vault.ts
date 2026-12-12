import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Off-Chain Isolated Vault Path
const VAULT_DIR = path.resolve(__dirname, '../../storage/vault');

// Ensure vault directory exists
if (!fs.existsSync(VAULT_DIR)) {
  fs.mkdirSync(VAULT_DIR, { recursive: true });
}

export class VaultStorageService {
  /**
   * Saves encrypted evidence buffer to disk in the isolated off-chain vault
   */
  static saveEncryptedBlob(filename: string, encryptedBuffer: Buffer): { filePath: string; storageRef: string } {
    const fileId = 'enc_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);
    const vaultFilename = `${fileId}_${path.basename(filename)}.aes256`;
    const fullPath = path.join(VAULT_DIR, vaultFilename);

    fs.writeFileSync(fullPath, encryptedBuffer);

    const storageRef = `vault://isolated-store.dfir.internal/encrypted/${vaultFilename}`;

    return {
      filePath: fullPath,
      storageRef,
    };
  }

  /**
   * Reads encrypted file from disk
   */
  static readEncryptedBlob(filePath: string): Buffer {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Vault storage reference file not found at: ${filePath}`);
    }
    return fs.readFileSync(filePath);
  }

  /**
   * Tamper Simulation: Modifies file bytes on disk to simulate unauthorized modification/corruption
   */
  static tamperFileOnDisk(filePath: string): void {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File does not exist on disk: ${filePath}`);
    }
    const data = fs.readFileSync(filePath);
    // Invert first byte or append corrupt payload
    if (data.length > 0) {
      data[0] = data[0] ^ 0xff;
    }
    fs.writeFileSync(filePath, data);
  }

  /**
   * Restores file bytes on disk
   */
  static writePristineBlob(filePath: string, buffer: Buffer): void {
    fs.writeFileSync(filePath, buffer);
  }
}
