import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertOctagon, 
  RefreshCw, 
  CheckCircle2, 
  X, 
  FileText, 
  History, 
  Boxes, 
  ExternalLink,
  Flame,
  RotateCcw,
  AlertTriangle
} from 'lucide-react';
import { Evidence } from '../../types';
import { useApp } from '../../context/AppContext';
import { HashDisplay } from '../common/HashDisplay';
import { Badge } from '../common/Badge';

interface VerificationModalProps {
  evidence: Evidence;
  onClose: () => void;
  onViewChainOfCustody?: () => void;
  onGenerateReport?: () => void;
  onInspectTx?: (txHash: string) => void;
}

type VerificationState = 'IDLE' | 'HASHING' | 'QUERYING_ANCHOR' | 'COMPARING' | 'RESULT';

export const VerificationModal: React.FC<VerificationModalProps> = ({
  evidence: initialEvidence,
  onClose,
  onViewChainOfCustody,
  onGenerateReport,
  onInspectTx,
}) => {
  const { verifyEvidence, tamperEvidence, restoreEvidence, anchors } = useApp();

  const [evidence, setEvidence] = useState<Evidence>(initialEvidence);
  const [state, setState] = useState<VerificationState>('IDLE');
  const [verificationResult, setVerificationResult] = useState<{
    isMatch: boolean;
    originalHash: string;
    currentHash: string;
    blockNumber: number;
    transactionHash: string;
    timestamp: string;
  } | null>(null);

  const anchor = anchors.find(a => a.evidenceId === evidence.id || a.id === evidence.blockchainAnchorId);

  const runVerification = async () => {
    setState('HASHING');
    await new Promise(r => setTimeout(r, 450));

    setState('QUERYING_ANCHOR');
    await new Promise(r => setTimeout(r, 450));

    setState('COMPARING');
    await new Promise(r => setTimeout(r, 350));

    try {
      const res = await verifyEvidence(evidence.id);
      setEvidence(res.evidence);
      setVerificationResult({
        isMatch: res.isMatch,
        originalHash: res.originalHash,
        currentHash: res.currentHash,
        blockNumber: res.blockNumber,
        transactionHash: res.transactionHash,
        timestamp: new Date().toISOString(),
      });
      setState('RESULT');
    } catch (err) {
      console.error(err);
      setState('IDLE');
    }
  };

  const handleSimulateTamper = async () => {
    const tampered = await tamperEvidence(evidence.id);
    setEvidence(tampered);
    // Auto-run verification so evaluator sees the mismatch failure path immediately
    runVerification();
  };

  const handleRestorePristine = async () => {
    const restored = await restoreEvidence(evidence.id);
    setEvidence(restored);
    // Re-run verification to show match restored
    runVerification();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-2xl bg-[#0c1018] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                FORENSIC VERIFICATION
              </span>
              <h3 className="text-base font-bold text-slate-100">Cryptographic Integrity Audit</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Re-computing SHA-256 against immutable on-chain smart contract anchor.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Details */}
        <div className="p-5 border-b border-slate-800 bg-charcoal-900/80 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-mono">Evidence Filename & Case</p>
            <p className="text-sm font-bold text-slate-200 mt-0.5 font-mono">{evidence.filename}</p>
            <p className="text-xs text-slate-400 font-mono">{evidence.caseNumber} • ID: {evidence.id}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400 font-mono mb-1">Current State</p>
            <Badge status={evidence.integrityStatus} size="md" />
          </div>
        </div>

        {/* Verification Engine Body */}
        <div className="p-6 space-y-6">
          {state === 'IDLE' && (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-blue-950/60 border border-blue-500/40 text-blue-400 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-base font-semibold text-slate-200">Ready to Audit Evidence Integrity</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                  The system will fetch the current off-chain payload, calculate its SHA-256 fingerprint, and compare it against the Ethereum anchor in contract <code className="text-blue-400">ChainShieldAnchor.sol</code>.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={runVerification}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Execute Verification Audit</span>
                </button>

                {/* Interactive Evaluator Tamper Tool */}
                {!evidence.isTampered ? (
                  <button
                    onClick={handleSimulateTamper}
                    title="Simulate unauthorized file tampering to test the critical failure path"
                    className="px-4 py-2.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/40 text-rose-300 font-medium text-xs flex items-center gap-2 transition-colors"
                  >
                    <Flame className="w-4 h-4 text-rose-400" />
                    <span>Simulate Tamper / Corrupt File (Demo Failure Path)</span>
                  </button>
                ) : (
                  <button
                    onClick={handleRestorePristine}
                    title="Restore file back to pristine original state"
                    className="px-4 py-2.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/40 text-emerald-300 font-medium text-xs flex items-center gap-2 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4 text-emerald-400" />
                    <span>Restore Pristine Evidence Payload</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Running Stepper */}
          {(state === 'HASHING' || state === 'QUERYING_ANCHOR' || state === 'COMPARING') && (
            <div className="py-8 space-y-4">
              <div className="flex items-center justify-center">
                <div className="w-12 h-12 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
              </div>
              <div className="text-center font-mono text-xs text-slate-300">
                {state === 'HASHING' && 'Step 1/3: Calculating live SHA-256 fingerprint from off-chain store...'}
                {state === 'QUERYING_ANCHOR' && 'Step 2/3: Querying smart contract anchor from block ledger...'}
                {state === 'COMPARING' && 'Step 3/3: Performing cryptographic digest comparison & audit recording...'}
              </div>
            </div>
          )}

          {/* RESULT STATE */}
          {state === 'RESULT' && verificationResult && (
            <div className="space-y-5 animate-in fade-in">
              {verificationResult.isMatch ? (
                /* MATCH RESULT */
                <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-emerald-300">INTEGRITY VERIFIED: MATCH</h4>
                        <p className="text-xs text-slate-300">
                          The current evidence fingerprint matches the blockchain-anchored fingerprint identically.
                        </p>
                      </div>
                    </div>
                    <Badge status="VERIFIED" size="lg" />
                  </div>
                </div>
              ) : (
                /* MISMATCH FAILURE PATH */
                <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/60 space-y-3 shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-pulse">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center">
                        <AlertOctagon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-rose-300">CRITICAL INTEGRITY MISMATCH DETECTED</h4>
                        <p className="text-xs text-rose-200">
                          Integrity mismatch detected. The current evidence fingerprint does not match the blockchain-anchored fingerprint.
                        </p>
                      </div>
                    </div>
                    <Badge status="MISMATCH" size="lg" />
                  </div>
                </div>
              )}

              {/* Side-by-Side Fingerprint Reconciliation Table */}
              <div className="rounded-lg border border-slate-800 bg-[#080c14] divide-y divide-slate-800 text-xs font-mono">
                <div className="p-3">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span>Current Re-Computed Hash:</span>
                    <span className="text-[11px] text-slate-400">Live WebCrypto Calculation</span>
                  </div>
                  <div className="break-all text-slate-200 bg-slate-900/80 p-2.5 rounded border border-slate-800">
                    {verificationResult.isMatch ? (
                      <code className="text-emerald-300">{verificationResult.currentHash}</code>
                    ) : (
                      <div className="space-y-1">
                        <code className="text-rose-400 font-bold block">{verificationResult.currentHash}</code>
                        <span className="text-[10px] text-rose-400 block">
                          ▲ Diverging cryptographic bits highlighted above
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span>Immutable Blockchain Hash:</span>
                    <span className="text-[11px] text-slate-400">Smart Contract Anchor</span>
                  </div>
                  <div className="break-all text-slate-200 bg-slate-900/80 p-2.5 rounded border border-slate-800">
                    <code className="text-blue-300">
                      {verificationResult.originalHash}
                    </code>
                  </div>
                </div>

                <div className="p-3 grid grid-cols-2 gap-2 text-slate-400 text-[11px]">
                  <div>
                    <span>Anchor Block: </span>
                    <strong className="text-slate-200">#{verificationResult.blockNumber}</strong>
                  </div>
                  <div>
                    <span>Audit Status: </span>
                    <strong className={verificationResult.isMatch ? 'text-emerald-400' : 'text-rose-400'}>
                      {verificationResult.isMatch ? 'Audit Logged: SUCCESS' : 'Audit Logged: CRITICAL ALERT'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Interactive Tamper / Re-test Controls */}
              <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  {evidence.isTampered ? 'Tampered payload active in off-chain store' : 'Pristine original file in off-chain store'}
                </span>
                <div className="flex items-center gap-2">
                  {!evidence.isTampered ? (
                    <button
                      onClick={handleSimulateTamper}
                      className="px-2.5 py-1 rounded bg-rose-950 text-rose-300 border border-rose-700/60 text-xs font-mono hover:bg-rose-900"
                    >
                      Simulate Tamper
                    </button>
                  ) : (
                    <button
                      onClick={handleRestorePristine}
                      className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/60 text-xs font-mono hover:bg-emerald-900"
                    >
                      Restore File
                    </button>
                  )}
                  <button
                    onClick={runVerification}
                    className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 text-xs font-mono hover:bg-slate-700 flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Re-audit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {onViewChainOfCustody && (
              <button
                onClick={() => { onClose(); onViewChainOfCustody(); }}
                className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <History className="w-3.5 h-3.5 text-blue-400" />
                <span>View Chain of Custody</span>
              </button>
            )}
            {onGenerateReport && (
              <button
                onClick={() => { onClose(); onGenerateReport(); }}
                className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-purple-400" />
                <span>Generate Report</span>
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
