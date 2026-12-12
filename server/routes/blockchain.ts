import { Router } from 'express';
import { ServerBlockchainService } from '../services/blockchain';
import { ServerAuditService } from '../services/audit';
import { db } from '../db/database';

export const blockchainRouter = Router();

// GET Network Status
blockchainRouter.get('/network', async (req, res) => {
  try {
    const info = await ServerBlockchainService.getNetworkInfo();
    res.json(info);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Anchor Evidence to Smart Contract
blockchainRouter.post('/anchor', async (req, res) => {
  try {
    const { evidenceId, incidentId, sha256, uploader } = req.body;
    if (!evidenceId || !sha256) {
      return res.status(400).json({ error: 'evidenceId and sha256 are required' });
    }

    const anchor = await ServerBlockchainService.anchorEvidence({
      evidenceId,
      incidentId: incidentId || 'CS-2026-000',
      sha256,
      uploader,
    });

    // Save anchor to database
    db.prepare(`
      INSERT OR REPLACE INTO blockchain_anchors (
        id, evidence_id, case_number, sha256, incident_id, timestamp, uploader,
        transaction_hash, block_number, contract_address, network, gas_used, confirmations, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      anchor.id,
      anchor.evidenceId,
      anchor.caseNumber,
      anchor.sha256,
      anchor.incidentId,
      anchor.timestamp,
      anchor.uploader,
      anchor.transactionHash,
      anchor.blockNumber,
      anchor.contractAddress,
      anchor.network,
      anchor.gasUsed,
      anchor.confirmations,
      anchor.status
    );

    // Update evidence record with anchor id
    db.prepare(`
      UPDATE evidence
      SET blockchain_anchor_id = ?, updated_at = ?
      WHERE id = ?
    `).run(anchor.id, new Date().toISOString(), evidenceId);

    ServerAuditService.log({
      action: 'BLOCKCHAIN_ANCHORED',
      userId: uploader || 'usr_marcus_vance',
      userName: 'Investigator',
      userRole: 'INVESTIGATOR',
      resourceType: 'ANCHOR',
      resourceId: anchor.id,
      resourceName: evidenceId,
      result: 'SUCCESS',
      severity: 'LOW',
      details: `SHA-256 fingerprint anchored to Solidity contract at block #${anchor.blockNumber}. Tx: ${anchor.transactionHash}. Gas: ${anchor.gasUsed}.`,
      technicalIdentifier: anchor.transactionHash,
    });

    res.status(201).json(anchor);
  } catch (err: any) {
    console.error('[Blockchain Anchor Error]', err);
    res.status(500).json({ error: err.message });
  }
});

// POST Verify Evidence Hash Against Smart Contract
blockchainRouter.post('/verify', async (req, res) => {
  try {
    const { evidenceId, currentSha256 } = req.body;
    if (!evidenceId || !currentSha256) {
      return res.status(400).json({ error: 'evidenceId and currentSha256 are required' });
    }

    const result = await ServerBlockchainService.verifyHash(evidenceId, currentSha256);

    const isMatch = result.isMatch;
    const now = new Date().toISOString();

    // Update evidence status in database
    const newStatus = isMatch ? 'VERIFIED' : 'MISMATCH';
    db.prepare(`
      UPDATE evidence
      SET status = ?, integrity_status = ?, last_verified_at = ?, updated_at = ?
      WHERE id = ?
    `).run(newStatus, newStatus, now, now, evidenceId);

    // Log audit event
    ServerAuditService.log({
      action: isMatch ? 'EVIDENCE_VERIFIED' : 'INTEGRITY_MISMATCH',
      userId: 'usr_marcus_vance',
      userName: 'Investigator',
      userRole: 'INVESTIGATOR',
      resourceType: 'EVIDENCE',
      resourceId: evidenceId,
      resourceName: evidenceId,
      result: isMatch ? 'SUCCESS' : 'ALERT',
      severity: isMatch ? 'LOW' : 'CRITICAL',
      details: isMatch
        ? `Integrity MATCH confirmed against blockchain anchor in block #${result.blockNumber}. Hash: ${result.currentHash}.`
        : `CRITICAL INTEGRITY FAILURE: Current hash (${result.currentHash}) DOES NOT MATCH on-chain hash (${result.anchoredHash}) in block #${result.blockNumber}.`,
      technicalIdentifier: result.anchoredHash,
    });

    res.json(result);
  } catch (err: any) {
    console.error('[Blockchain Verify Error]', err);
    res.status(500).json({ error: err.message });
  }
});

// GET Anchor by evidenceId
blockchainRouter.get('/record/:evidenceId', async (req, res) => {
  try {
    const record = await ServerBlockchainService.getAnchor(req.params.evidenceId);
    res.json(record);
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

// GET All Anchors
blockchainRouter.get('/anchors', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM blockchain_anchors ORDER BY block_number DESC').all() as any[];
    const parsed = rows.map(r => ({
      ...r,
      evidenceId: r.evidence_id,
      caseNumber: r.case_number,
      incidentId: r.case_number,
      transactionHash: r.transaction_hash,
      blockNumber: r.block_number,
      contractAddress: r.contract_address,
      gasUsed: r.gas_used,
    }));
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
