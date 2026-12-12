import { ServerCryptoService } from '../server/services/crypto';
import { VaultStorageService } from '../server/services/vault';
import { db } from '../server/db/database';
import fs from 'fs';

function runStage2Verification() {
  console.log('====================================================');
  console.log('       CHAINSHIELD STAGE 2 VERIFICATION SUITE       ');
  console.log('====================================================\n');

  let passed = 0;
  let total = 0;

  function assert(title: string, condition: boolean, extra?: string) {
    total++;
    if (condition) {
      passed++;
      console.log(`  [PASS] ${title}`);
    } else {
      console.error(`  [FAIL] ${title} - ${extra || 'Assertion failed'}`);
    }
  }

  // TEST 1: Cryptographic SHA-256 Engine
  console.log('[1] Testing Server SHA-256 Cryptographic Engine...');
  const sampleData = Buffer.from('ChainShield Incident Forensic Artifact - Memory Dump Dump_PID_4819.raw');
  const hash = ServerCryptoService.computeSHA256(sampleData);
  assert('SHA-256 length is 64 hex characters', hash.length === 64);
  assert('SHA-256 is deterministic', ServerCryptoService.computeSHA256(sampleData) === hash);

  // TEST 2: Real AES-256-GCM Envelope Encryption
  console.log('\n[2] Testing AES-256-GCM Encryption & Decryption Engine...');
  const enc = ServerCryptoService.encrypt(sampleData);
  assert('Ciphertext is generated and not empty', enc.encryptedBuffer.length > 0);
  assert('IV is 12 bytes / 24 hex characters (prefixed with 0x)', enc.iv.startsWith('0x') && enc.iv.length === 26);
  assert('Auth tag is 16 bytes / 32 hex characters', enc.authTag.length === 32);
  assert('Ciphertext is completely distinct from plaintext', !enc.encryptedBuffer.equals(sampleData));

  const decrypted = ServerCryptoService.decrypt(enc.encryptedBuffer, enc.iv, enc.authTag);
  assert('Decrypted payload exactly matches original plaintext', decrypted.equals(sampleData));

  // TEST 3: Off-Chain Vault Storage
  console.log('\n[3] Testing Isolated Off-Chain Vault Storage...');
  const testFilename = 'evidence_test_sample.log';
  const vaultResult = VaultStorageService.saveEncryptedBlob(testFilename, enc.encryptedBuffer);
  assert('Vault file written to storage/vault/', fs.existsSync(vaultResult.filePath));
  assert('Storage reference is formed correctly', vaultResult.storageRef.startsWith('vault://isolated-store.dfir.internal/encrypted/'));

  const readBack = VaultStorageService.readEncryptedBlob(vaultResult.filePath);
  assert('Stored encrypted blob matches original cipher buffer', readBack.equals(enc.encryptedBuffer));

  // TEST 4: Physical Disk Tampering Simulation & Pristine Restoration
  console.log('\n[4] Testing Physical Disk Tampering & Integrity Restoration...');
  VaultStorageService.tamperFileOnDisk(vaultResult.filePath);
  const tamperedBlob = VaultStorageService.readEncryptedBlob(vaultResult.filePath);
  assert('Disk file bytes physically altered', !tamperedBlob.equals(enc.encryptedBuffer));

  const tamperedHash = ServerCryptoService.computeSHA256(tamperedBlob);
  assert('Corrupted hash does NOT match original pristine hash', tamperedHash !== hash);

  VaultStorageService.writePristineBlob(vaultResult.filePath, enc.encryptedBuffer);
  const restoredBlob = VaultStorageService.readEncryptedBlob(vaultResult.filePath);
  assert('Restored disk bytes match original cipher payload', restoredBlob.equals(enc.encryptedBuffer));
  assert('Restored hash matches original pristine hash', ServerCryptoService.computeSHA256(restoredBlob) === ServerCryptoService.computeSHA256(enc.encryptedBuffer));

  // TEST 5: SQLite Persistent Database Engine
  console.log('\n[5] Testing SQLite Database Schema & Persistence...');
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((t: any) => t.name);
  assert('Cases table exists', tables.includes('cases'));
  assert('Evidence table exists', tables.includes('evidence'));
  assert('Audit logs table exists', tables.includes('audit_logs'));
  assert('Users table exists', tables.includes('users'));
  assert('Reports table exists', tables.includes('reports'));

  const caseCount = (db.prepare('SELECT COUNT(*) as count FROM cases').get() as any).count;
  const userCount = (db.prepare('SELECT COUNT(*) as count FROM users').get() as any).count;
  const auditCount = (db.prepare('SELECT COUNT(*) as count FROM audit_logs').get() as any).count;
  assert(`Cases seeded/persisted (${caseCount} records)`, caseCount > 0);
  assert(`Users seeded/persisted (${userCount} records)`, userCount > 0);
  assert(`Audit logs seeded/persisted (${auditCount} records)`, auditCount > 0);

  // Clean up test file
  try {
    fs.unlinkSync(vaultResult.filePath);
  } catch {}

  console.log('\n====================================================');
  console.log(`  STAGE 2 VERIFICATION RESULTS: ${passed}/${total} TESTS PASSED`);
  console.log('====================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runStage2Verification();
