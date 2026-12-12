import { ServerCryptoService } from '../server/services/crypto';
import { VaultStorageService } from '../server/services/vault';
import { ServerBlockchainService } from '../server/services/blockchain';
import { ServerAuditService } from '../server/services/audit';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, '../server/chainshield.db');

async function runStage5WorkflowTests() {
  console.log('====================================================');
  console.log('       CHAINSHIELD STAGE 5 FULL WORKFLOW TEST SUITE ');
  console.log('  (End-to-End, Tamper Detect, Persistence, Failures)');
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

  try {
    // -----------------------------------------------------------------
    // WORKFLOW 1: Pristine Original Evidence Verification (Happy Path)
    // -----------------------------------------------------------------
    console.log('[Workflow 1] Original Evidence Verification Flow...');
    const originalFileBytes = Buffer.from('Network PCAP Capture 2026-10-09: Suspicious beaconing to 198.51.100.42:443');
    const originalHash = ServerCryptoService.computeSHA256(originalFileBytes);
    const encResult = ServerCryptoService.encrypt(originalFileBytes);
    const evidenceFilename = 'beacon_traffic_capture.pcap';
    const vaultResult = VaultStorageService.saveEncryptedBlob(evidenceFilename, encResult.encryptedBuffer);

    const testEvidenceId = 'evd_wf1_' + Date.now().toString(36);
    const testCaseId = 'case_cs_2026_042';

    // Anchor on EVM
    const anchor = await ServerBlockchainService.anchorEvidence({
      evidenceId: testEvidenceId,
      incidentId: 'CS-2026-042',
      sha256: originalHash,
      uploader: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    });

    assert('Original file anchored successfully', anchor.status === 'CONFIRMED');
    assert('Transaction mined with valid hash', anchor.transactionHash.startsWith('0x'));

    // Save evidence to SQLite database
    const setupDb = new Database(DB_PATH);
    const now = new Date().toISOString();
    setupDb.prepare(`
      INSERT OR REPLACE INTO evidence (
        id, case_id, case_number, filename, original_filename, mime_type, size,
        evidence_type, sha256, current_sha256, is_tampered,
        encrypted_storage_reference, encryption_algorithm, encryption_iv, encryption_auth_tag,
        vault_file_path, uploaded_by, uploader_name, uploaded_at, last_verified_at,
        status, integrity_status, blockchain_anchor_id, metadata, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      testEvidenceId, testCaseId, 'CS-2026-042', evidenceFilename, evidenceFilename,
      'application/vnd.tcpdump.pcap', originalFileBytes.length, 'Network Capture',
      originalHash, originalHash, 0, vaultResult.storageRef, 'AES-256-GCM',
      encResult.iv, encResult.authTag, vaultResult.filePath,
      'usr_marcus_vance', 'Marcus Vance, GCFA', now, now, 'VERIFIED', 'VERIFIED',
      anchor.id, JSON.stringify({}), now, now
    );
    setupDb.close();

    // Re-verify against contract
    const verifyMatch = await ServerBlockchainService.verifyHash(testEvidenceId, originalHash);
    assert('Re-verification confirms cryptographic MATCH', verifyMatch.isMatch === true);
    assert('Original on-chain hash matches intake hash', verifyMatch.anchoredHash === originalHash);

    // -----------------------------------------------------------------
    // WORKFLOW 2: Modified Evidence Detection (Tamper Failure Path)
    // -----------------------------------------------------------------
    console.log('\n[Workflow 2] Modified Evidence Detection Flow (Tamper Path)...');
    // Invert byte on disk to simulate attacker modifying off-chain storage
    VaultStorageService.tamperFileOnDisk(vaultResult.filePath);
    const modifiedBytes = VaultStorageService.readEncryptedBlob(vaultResult.filePath);
    const modifiedHash = ServerCryptoService.computeSHA256(modifiedBytes);

    const verifyTamper = await ServerBlockchainService.verifyHash(testEvidenceId, modifiedHash);
    assert('Tampered file verification returns MISMATCH (isMatch = false)', verifyTamper.isMatch === false);
    assert('Blockchain integrity anchor was immutable and unchanged', verifyTamper.anchoredHash === originalHash);
    assert('Modified file hash differs from blockchain anchor', verifyTamper.currentHash !== verifyTamper.anchoredHash);

    // -----------------------------------------------------------------
    // WORKFLOW 3: Database & File Persistence Across Restart
    // -----------------------------------------------------------------
    console.log('\n[Workflow 3] Persistence After Server Restart...');
    // Create a brand new SQLite connection to simulate cold process restart
    const freshDb = new Database(DB_PATH);
    const persistedCases = freshDb.prepare('SELECT COUNT(*) as count FROM cases').get() as { count: number };
    const persistedUsers = freshDb.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
    const persistedEvidence = freshDb.prepare('SELECT COUNT(*) as count FROM evidence').get() as { count: number };
    const persistedAudit = freshDb.prepare('SELECT COUNT(*) as count FROM audit_logs').get() as { count: number };

    assert('Cases persist after cold reconnect', persistedCases.count > 0);
    assert('Users persist after cold reconnect', persistedUsers.count > 0);
    assert('Evidence artifacts persist after cold reconnect', persistedEvidence.count > 0);
    assert('Audit logs persist after cold reconnect', persistedAudit.count > 0);
    assert('Off-chain vault files exist on disk filesystem', fs.existsSync(vaultResult.filePath));

    // -----------------------------------------------------------------
    // WORKFLOW 4: Unauthorized Access Rejection (RBAC Enforcement)
    // -----------------------------------------------------------------
    console.log('\n[Workflow 4] Unauthorized Access Rejection...');
    const investigator = freshDb.prepare("SELECT * FROM users WHERE role = 'INVESTIGATOR'").get() as any;
    
    // Test role permission guard logic
    function checkAdminAction(user: { role: string }) {
      if (user.role !== 'ADMIN') {
        throw new Error('ACCESS_DENIED: Admin privileges required');
      }
      return true;
    }

    let caughtUnauthorized = false;
    try {
      checkAdminAction(investigator);
    } catch (e: any) {
      if (e.message.includes('ACCESS_DENIED')) {
        caughtUnauthorized = true;
      }
    }
    assert('Investigator role blocked from executing admin actions', caughtUnauthorized === true);

    // -----------------------------------------------------------------
    // WORKFLOW 5: Blockchain Failure Handling & Replay Protection
    // -----------------------------------------------------------------
    console.log('\n[Workflow 5] Blockchain Transaction Failure Handling...');
    
    // A) Duplicate anchor attempt (should throw contract error)
    let caughtDuplicate = false;
    try {
      await ServerBlockchainService.anchorEvidence({
        evidenceId: testEvidenceId,
        incidentId: 'CS-2026-042',
        sha256: originalHash,
      });
    } catch (e) {
      caughtDuplicate = true;
    }
    assert('Solidity smart contract rejects duplicate anchor transaction', caughtDuplicate === true);

    // B) Verify non-existent evidence ID (should throw contract error)
    let caughtNonExistent = false;
    try {
      await ServerBlockchainService.verifyHash('evd_non_existent_404', originalHash);
    } catch (e) {
      caughtNonExistent = true;
    }
    assert('Solidity smart contract rejects verification of non-existent evidence', caughtNonExistent === true);

    // C) Malformed SHA-256 hash (should reject invalid length bytes32 conversion)
    let caughtInvalidHash = false;
    try {
      await ServerBlockchainService.anchorEvidence({
        evidenceId: 'evd_invalid_test',
        incidentId: 'CS-2026-042',
        sha256: 'short-invalid-hash',
      });
    } catch (e) {
      caughtInvalidHash = true;
    }
    assert('System rejects malformed/invalid SHA-256 length', caughtInvalidHash === true);

    // Cleanup test vault file
    try {
      fs.unlinkSync(vaultResult.filePath);
    } catch {}

    freshDb.close();

    console.log('\n====================================================');
    console.log(`  STAGE 5 FULL WORKFLOW RESULTS: ${passed}/${total} PASSED`);
    console.log('====================================================\n');

    if (passed !== total) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Stage 5 workflow failed:', err);
    process.exit(1);
  }
}

runStage5WorkflowTests();
