# ChainShield — Digital Evidence Integrity & Chain-of-Custody Platform

> **"Trust the evidence. Verify the integrity."**  
> *Blockchain-Anchored Digital Evidence Integrity & Chain-of-Custody Platform*

---

## 1. Executive Summary & Legal Positioning

**ChainShield** manages digital evidence collected during cyber incidents and creates an immutable, verifiable integrity record for every evidence artifact.

> *"ChainShield provides a verifiable digital chain of custody by cryptographically fingerprinting evidence and anchoring its integrity record to a blockchain while keeping the underlying evidence encrypted and off-chain. Designed to support evidence integrity, accountability and auditability."*

### Key Architectural Separation:
* **The Raw Evidence File Stays Strictly Off-Chain:** Evidence artifacts (PCAPs, memory dumps, disk images, logs, emails) are encrypted using **AES-256-GCM** with unique initialization vectors and stored in an isolated off-chain vault. Raw evidence **never** touches the blockchain.
* **The Cryptographic Integrity Fingerprint Goes On-Chain:** The platform computes a cryptographic **SHA-256** digest and anchors this fingerprint alongside case docket linkage to an Ethereum-compatible smart contract (`ChainShieldAnchor.sol`).
* **Verifiable Chain of Custody:** Any investigator, court officer, or auditor can re-compute the SHA-256 hash at any point in the investigation.
  * **MATCH:** Cryptographic integrity verified against the immutable block height.
  * **MISMATCH:** Potential file modification or tampering immediately detected and flagged.

---

## 2. Core Forensic Workflow & Acceptance Test Demonstration

### Happy Path (Integrity Verified):
1. **Login:** Authenticate as Lead Investigator (Marcus Vance, GCFA) or Admin (Sarah Lin, CISO).
2. **Open / Select Docket:** Browse active cases (e.g., `CS-2026-042: Executive Phishing & OAuth Token Exfiltration`).
3. **Evidence Intake Pipeline:**
   * **Step 1 — File Ingestion:** Drop evidence files or select instant simulated forensic artifacts (PCAP, Memory Dump, EML, EVTX).
   * **Step 2 — Forensic Metadata:** Enter acquisition source, collection method, investigator credentials, and location.
   * **Step 3 — Staged Processing Pipeline:**
     * File Ingestion & Buffer Verification
     * Cryptographic SHA-256 Fingerprinting
     * AES-256-GCM Envelope Encryption
     * Isolated Off-Chain Storage
     * Smart Contract Anchor Dispatch
     * Block Confirmation & Receipt
   * **Step 4 — Confirmation:** View generated Evidence ID, SHA-256 digest, vault URI, and mined transaction hash.
4. **Inspect Evidence & Chain of Custody:** View the forensic timeline tracking physical collection, upload, encryption, and on-chain anchoring.
5. **Run Verification:** Execute cryptographic re-audit. Current hash is compared to on-chain anchor -> **MATCH** confirmed.
6. **Generate Certification Report:** Export legal-grade Evidence Integrity Certificate via Print/PDF or raw JSON.

### Failure Path (Tampering Detected):
1. Open any evidence item (or navigate to `/verification`).
2. Click **"Simulate Tamper / Corrupt File (Demo Failure Path)"**.
3. The platform simulates an unauthorized byte alteration in the off-chain vault.
4. Trigger **Verify Integrity**.
5. The system performs a live side-by-side comparison:
   * Current Hash ≠ Original Blockchain Hash
   * **CRITICAL INTEGRITY MISMATCH DETECTED**
   * Message: *"Integrity mismatch detected. The current evidence fingerprint does not match the blockchain-anchored fingerprint."*
6. A high-priority **CRITICAL ALERT** audit event and notification are automatically dispatched.
7. Click **"Restore Pristine File"** to reset the artifact back to its pristine state and re-verify.

---

## 3. Technology Stack & Architecture

* **Frontend / UI:** React 18, TypeScript, Tailwind CSS, Lucide Icons, JetBrains Mono typography.
* **Cryptography Engine:**
  * **SHA-256:** Native WebCrypto `SubtleCrypto.digest` with fallback to CryptoJS.
  * **AES-256-GCM:** 96-bit initialization vectors, authenticated encryption envelopes, and simulated KMS key references.
* **Blockchain Layer:**
  * Solidity Smart Contract: `src/contracts/ChainShieldAnchor.sol` (EVM ^0.8.20).
  * Environment: Local Testnet / EVM Anvil compatible (Chain ID: `31337`).
  * Features: Gas calculation, block height increments, tx hashes, and transaction receipt drawer.
* **Role-Based Access Control (RBAC):**
  * `ADMIN`: Full console oversight, user provisioning, role assignments, system health diagnostics, blockchain configuration.
  * `INVESTIGATOR`: Docket opening, evidence intake, metadata tagging, verification audits, report generation.
  * Extensible roles: `FORENSIC_ANALYST`, `LEGAL_REVIEWER`.
  * Evaluator Quick Switcher: 1-click role switcher in top header to test permissions without re-logging in.
* **Command Palette:** Activated via `⌘K` or `Ctrl+K`.

---

## 4. Local Development & Running

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build production bundle
npm run build
```

ChainShield will be accessible at:
```
http://localhost:5173
```
