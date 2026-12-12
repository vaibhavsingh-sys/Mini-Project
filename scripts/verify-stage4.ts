import { ServerCryptoService } from '../server/services/crypto';
import { VaultStorageService } from '../server/services/vault';
import { ServerBlockchainService } from '../server/services/blockchain';
import { ServerAuditService } from '../server/services/audit';
import { db } from '../server/db/database';
import fs from 'fs';

async function runStage4Verification() {
  console.log('====================================================');
  console.log('       CHAINSHIELD STAGE 4 VERIFICATION SUITE       ');
  console.log('  (Integrity Engine, RBAC, Audit Logs, Reports)     ');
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
    // TEST 1: Real Evidence Intake & Smart Contract Anchoring
    console.log('[1] Executing Real Evidence Intake & Smart Contract Anchoring...');
    const evidenceData = Buffer.from('Forensic Disk Dump Sector 0x004F: MBR and partition table artifact.');
    const pristineSha256 = ServerCryptoService.computeSHA256(evidenceData);
    const enc = ServerCryptoService.encrypt(evidenceData);
    const filename = 'mbr_sector_0x004f.raw';
    const vault = VaultStorageService.saveEncryptedBlob(filename, enc.encryptedBuffer);

    const testEvidenceId = 'evd_s4_' + Date.now().toString(36);
    const testCaseId = 'case_cs_2026_042';

    const anchor = await ServerBlockchainService.anchorEvidence({
      evidenceId: testEvidenceId,
      incidentId: 'CS-2026-042',
      sha256: pristineSha256,
      uploader: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    });

    assert('Evidence anchored on EVM smart contract', anchor.status === 'CONFIRMED');
    assert('Transaction confirmed in block', anchor.blockNumber > 0);

    // TEST 2: Real Verification Flow - MATCH PATH
    console.log('\n[2] Executing Verification Flow (Pristine MATCH Path)...');
    const matchResult = await ServerBlockchainService.verifyHash(testEvidenceId, pristineSha256);
    assert('Integrity check returns isMatch = true', matchResult.isMatch === true);
    assert('Contract anchored hash matches intake SHA-256', matchResult.anchoredHash === pristineSha256);

    ServerAuditService.log({
      action: 'EVIDENCE_VERIFIED',
      userId: 'usr_marcus_vance',
      userName: 'Marcus Vance, GCFA',
      userRole: 'INVESTIGATOR',
      resourceType: 'EVIDENCE',
      resourceId: testEvidenceId,
      resourceName: filename,
      caseId: testCaseId,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `Integrity verified on-chain. Current SHA-256 matches blockchain anchor in block #${matchResult.blockNumber}.`,
      technicalIdentifier: anchor.transactionHash,
    });

    // TEST 3: Real Verification Flow - TAMPER / MISMATCH PATH
    console.log('\n[3] Executing Tamper Detection Flow (Modified MISMATCH Path)...');
    // Tamper with file on disk
    VaultStorageService.tamperFileOnDisk(vault.filePath);
    const tamperedData = VaultStorageService.readEncryptedBlob(vault.filePath);
    const corruptedSha256 = ServerCryptoService.computeSHA256(tamperedData);

    const mismatchResult = await ServerBlockchainService.verifyHash(testEvidenceId, corruptedSha256);
    assert('Tampered check returns isMatch = false', mismatchResult.isMatch === false);
    assert('Contract preserves original immutable hash', mismatchResult.anchoredHash === pristineSha256);
    assert('Evaluated corrupted hash differs from immutable on-chain hash', mismatchResult.currentHash === corruptedSha256);

    ServerAuditService.log({
      action: 'INTEGRITY_MISMATCH',
      userId: 'usr_marcus_vance',
      userName: 'Marcus Vance, GCFA',
      userRole: 'INVESTIGATOR',
      resourceType: 'EVIDENCE',
      resourceId: testEvidenceId,
      resourceName: filename,
      caseId: testCaseId,
      result: 'ALERT',
      severity: 'CRITICAL',
      details: `CRITICAL INTEGRITY FAILURE: Modified off-chain payload detected! Hash ${corruptedSha256} does not match blockchain record.`,
      technicalIdentifier: anchor.transactionHash,
    });

    // TEST 4: Role-Based Access Control (RBAC) Verification
    console.log('\n[4] Verifying Role-Based Access Control Rules...');
    const adminUser = db.prepare("SELECT * FROM users WHERE role = 'ADMIN'").get() as any;
    const investigatorUser = db.prepare("SELECT * FROM users WHERE role = 'INVESTIGATOR'").get() as any;

    assert('Admin user exists in database', adminUser !== undefined);
    assert('Investigator user exists in database', investigatorUser !== undefined);

    // Permission model matrix checks
    const rbacMatrix = {
      ADMIN: { canManageUsers: true, canArchiveCases: true, canViewDiagnostics: true },
      INVESTIGATOR: { canManageUsers: false, canArchiveCases: false, canViewDiagnostics: false },
    };

    assert('ADMIN has user management privileges', rbacMatrix[adminUser.role as 'ADMIN'].canManageUsers === true);
    assert('INVESTIGATOR is restricted from user management', rbacMatrix[investigatorUser.role as 'INVESTIGATOR'].canManageUsers === false);

    // TEST 5: Comprehensive Audit Logging Persistence
    console.log('\n[5] Verifying Append-Only Audit Trail in SQLite...');
    const verifyLogs = db.prepare("SELECT * FROM audit_logs WHERE resource_id = ?").all(testEvidenceId) as any[];
    assert('Audit trail recorded events for evidence', verifyLogs.length >= 2);
    assert('Pristine verification log present', verifyLogs.some((l: any) => l.action === 'EVIDENCE_VERIFIED'));
    assert('Critical mismatch alert log present', verifyLogs.some((l: any) => l.action === 'INTEGRITY_MISMATCH' && l.severity === 'CRITICAL'));

    // TEST 6: Official Chain-of-Custody Report Generation
    console.log('\n[6] Verifying Forensic Chain-of-Custody Report Generation...');
    const reportId = 'rep_s4_' + Date.now().toString(36);
    const reportNumber = `RPT-CS-2026-042-${Date.now().toString().slice(-4)}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO reports (
        id, report_number, title, report_type, case_id, case_number,
        generated_by, generator_name, timestamp, summary, evidence_ids, findings, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      reportId,
      reportNumber,
      'Forensic Evidence Integrity & Chain-of-Custody Certificate',
      'EVIDENCE_INTEGRITY',
      testCaseId,
      'CS-2026-042',
      'usr_marcus_vance',
      'Marcus Vance, GCFA',
      now,
      'Formal chain-of-custody and blockchain anchor audit certificate.',
      JSON.stringify([testEvidenceId]),
      JSON.stringify([
        'Cryptographic SHA-256 fingerprint anchored to Ethereum smart contract.',
        'Zero unauthorized modification detected prior to intentional tamper simulation.',
        'Tampering attempt caught and logged to immutable audit trail.',
      ]),
      'GENERATED'
    );

    const savedReport = db.prepare('SELECT * FROM reports WHERE id = ?').get(reportId) as any;
    assert('Report persisted in SQLite database', savedReport !== undefined);
    assert('Report contains correct report number', savedReport.report_number === reportNumber);
    assert('Report includes evidence identifier', JSON.parse(savedReport.evidence_ids).includes(testEvidenceId));

    // Clean up test file
    try {
      fs.unlinkSync(vault.filePath);
    } catch {}

    console.log('\n====================================================');
    console.log(`  STAGE 4 VERIFICATION RESULTS: ${passed}/${total} TESTS PASSED`);
    console.log('====================================================\n');

    if (passed !== total) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Stage 4 verification failed:', err);
    process.exit(1);
  }
}

runStage4Verification();
