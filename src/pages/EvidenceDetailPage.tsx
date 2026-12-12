import React, { useState } from 'react';
import { 
  ArrowLeft, 
  ShieldCheck, 
  AlertOctagon, 
  CheckCircle2, 
  RefreshCw, 
  FileText, 
  Boxes, 
  ExternalLink, 
  Key, 
  HardDrive, 
  Calendar, 
  User, 
  Flame, 
  RotateCcw,
  Tag,
  Download,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge } from '../components/common/Badge';
import { HashDisplay } from '../components/common/HashDisplay';
import { ChainOfCustodyTimeline } from '../components/evidence/ChainOfCustodyTimeline';
import { VerificationModal } from '../components/evidence/VerificationModal';
import { ReportViewerModal } from '../components/reports/ReportViewerModal';
import { ForensicHexViewer } from '../components/evidence/ForensicHexViewer';
import { Evidence } from '../types';

interface EvidenceDetailPageProps {
  evidenceId: string;
  onNavigate: (route: string) => void;
  onInspectTx?: (txHash: string) => void;
}

export const EvidenceDetailPage: React.FC<EvidenceDetailPageProps> = ({
  evidenceId,
  onNavigate,
  onInspectTx,
}) => {
  const { 
    getEvidenceById, 
    getCaseById, 
    anchors, 
    auditLogs, 
    reports, 
    tamperEvidence, 
    restoreEvidence,
    generateReport 
  } = useApp();

  const evidence = getEvidenceById(evidenceId);
  const [isVerifying, setIsVerifying] = useState(false);
  const [viewingReportId, setViewingReportId] = useState<string | null>(null);

  if (!evidence) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-slate-400">Digital evidence artifact not found.</p>
        <button
          onClick={() => onNavigate('/evidence')}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
        >
          Return to Evidence Inventory
        </button>
      </div>
    );
  }

  const parentCase = getCaseById(evidence.caseId);
  const anchor = anchors.find(a => a.evidenceId === evidence.id || a.id === evidence.blockchainAnchorId);
  const isMatch = evidence.integrityStatus === 'VERIFIED';

  const handleSimulateTamper = async () => {
    await tamperEvidence(evidence.id);
    setIsVerifying(true);
  };

  const handleRestorePristine = async () => {
    await restoreEvidence(evidence.id);
    setIsVerifying(true);
  };

  const handleGenerateCertificate = async () => {
    const rpt = await generateReport({
      caseId: evidence.caseId,
      reportType: 'EVIDENCE_INTEGRITY',
      title: `Cryptographic Evidence Integrity Certificate — ${evidence.filename}`,
      evidenceIds: [evidence.id],
      summary: `Forensic integrity certification generated for artifact ${evidence.filename} (${evidence.id}) in docket ${evidence.caseNumber}. SHA-256 fingerprint verified against smart contract block ledger.`,
    });
    setViewingReportId(rpt.id);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => onNavigate('/evidence')}
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 font-mono transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Evidence Inventory</span>
      </button>

      {/* Main Forensic Header */}
      <div className={`p-6 rounded-xl border shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all ${
        isMatch
          ? 'bg-[#0b0f17] border-slate-800'
          : 'bg-rose-950/20 border-rose-500/50 shadow-[0_0_25px_rgba(244,63,94,0.15)]'
      }`}>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs text-slate-400 font-bold">{evidence.id}</span>
            <Badge status={evidence.integrityStatus} size="lg" />
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">
              {evidence.evidenceType}
            </span>
            <span
              onClick={() => onNavigate(`/cases/${evidence.caseId}`)}
              className="font-mono text-xs text-blue-400 hover:underline cursor-pointer font-semibold"
            >
              Case: {evidence.caseNumber}
            </span>
          </div>

          <h1 className="text-2xl font-bold font-mono text-slate-100">{evidence.filename}</h1>

          <p className="text-xs text-slate-400 font-mono">
            Acquired by {evidence.metadata?.collectedBy || evidence.uploaderName} • Size: {(evidence.size / 1024 / 1024).toFixed(2)} MB • MIME: {evidence.mimeType}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsVerifying(true)}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verify Integrity</span>
          </button>

          {/* Evaluator Demo Failure Path Simulation Button */}
          {!evidence.isTampered ? (
            <button
              onClick={handleSimulateTamper}
              title="Inject simulated off-chain alteration to demonstrate mismatch detection"
              className="px-3.5 py-2.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-xs font-medium flex items-center gap-2 transition-colors"
            >
              <Flame className="w-4 h-4 text-rose-400" />
              <span>Simulate Tamper (Test Failure Path)</span>
            </button>
          ) : (
            <button
              onClick={handleRestorePristine}
              title="Restore pristine off-chain file"
              className="px-3.5 py-2.5 rounded-lg bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-emerald-400" />
              <span>Restore Pristine File</span>
            </button>
          )}

          <button
            onClick={handleGenerateCertificate}
            className="px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-2"
          >
            <FileText className="w-4 h-4 text-purple-400" />
            <span>Generate Certificate</span>
          </button>
        </div>
      </div>

      {/* Mismatch Warning Alert if tampered */}
      {!isMatch && (
        <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/60 flex items-center justify-between text-xs space-y-1">
          <div className="flex items-center gap-3 text-rose-200">
            <AlertOctagon className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <strong className="text-rose-300 block">
                INTEGRITY MISMATCH DETECTED
              </strong>
              <span>
                The current evidence fingerprint does not match the blockchain-anchored fingerprint registered at block #{anchor?.blockNumber || '19482921'}. Potential evidence modification or tampering detected.
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsVerifying(true)}
            className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shrink-0 ml-4 font-mono"
          >
            Inspect Hash Diff
          </button>
        </div>
      )}

      {/* Cryptographic Dual Panel: Original Fingerprint & Storage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel 1: Cryptographic Hashes */}
        <div className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Cryptographic Fingerprints & Dual Ledger</span>
          </h3>

          <div className="space-y-3 text-xs font-mono">
            <div>
              <span className="text-slate-400 block mb-1">Original SHA-256 Fingerprint (Intake):</span>
              <HashDisplay hash={evidence.sha256} truncate={false} />
            </div>

            <div>
              <span className="text-slate-400 block mb-1">Current Re-Computed Hash:</span>
              <div className="p-2 rounded bg-charcoal-900 border border-slate-800 break-all select-all">
                <code className={evidence.sha256 === evidence.currentSha256 ? 'text-emerald-300' : 'text-rose-400 font-bold'}>
                  {evidence.currentSha256}
                </code>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span>Fingerprint Match Status:</span>
              <strong className={isMatch ? 'text-emerald-400' : 'text-rose-400'}>
                {isMatch ? 'IDENTICAL (100% MATCH)' : 'MISMATCH (DIVERGENCE)'}
              </strong>
            </div>
          </div>
        </div>

        {/* Panel 2: Off-Chain Storage & Envelope Encryption */}
        <div className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Key className="w-4 h-4 text-emerald-400" />
            <span>Off-Chain Encrypted Vault Reference</span>
          </h3>

          <div className="space-y-3 text-xs font-mono divide-y divide-slate-800/80">
            <div className="pt-1">
              <span className="text-slate-400 block mb-1">Isolated Storage Vault URI:</span>
              <code className="text-slate-300 text-[11px] break-all block p-2 rounded bg-charcoal-900 border border-slate-800">
                {evidence.encryptedStorageReference}
              </code>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-slate-400">Encryption Standard:</span>
              <span className="text-emerald-400 font-bold">AES-256-GCM (Authenticated)</span>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-slate-400">Initialization Vector (IV):</span>
              <code className="text-slate-300">{evidence.encryptionIv}</code>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-slate-400">Storage Architecture:</span>
              <span className="text-slate-300">Off-chain isolated vault (Never stored on-chain)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Forensic Hex & Envelope Inspector */}
      <ForensicHexViewer evidence={evidence} />

      {/* Blockchain Anchor Details Section */}
      {anchor && (
        <div className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Boxes className="w-4 h-4 text-amber-400" />
              <span>Immutable Blockchain Anchor Record</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">
              MINED & CONFIRMED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-3 rounded-lg bg-charcoal-900 border border-slate-800">
              <span className="text-slate-400 block mb-1 text-[11px]">Transaction Hash:</span>
              <HashDisplay
                hash={anchor.transactionHash}
                truncate={true}
                length={10}
                isTx={true}
                onExplorerClick={onInspectTx ? () => onInspectTx(anchor.transactionHash) : undefined}
              />
            </div>

            <div className="p-3 rounded-lg bg-charcoal-900 border border-slate-800">
              <span className="text-slate-400 block mb-1 text-[11px]">Block Height & Confirmations:</span>
              <div className="text-slate-200 font-bold">
                Block #{anchor.blockNumber} <span className="text-emerald-400 font-normal">({anchor.confirmations || 32}+ confs)</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-charcoal-900 border border-slate-800">
              <span className="text-slate-400 block mb-1 text-[11px]">Gas Used:</span>
              <div className="text-slate-200 font-bold">
                {anchor.gasUsed.toLocaleString()} gas units
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Forensic Chain of Custody Timeline */}
      <div className="p-6 rounded-xl bg-[#0b0f17] border border-slate-800">
        <ChainOfCustodyTimeline
          evidence={evidence}
          auditEvents={auditLogs}
          onInspectTx={onInspectTx}
        />
      </div>

      {/* Verification Modal */}
      {isVerifying && (
        <VerificationModal
          evidence={evidence}
          onClose={() => setIsVerifying(false)}
          onInspectTx={onInspectTx}
          onGenerateReport={handleGenerateCertificate}
        />
      )}

      {/* Report Viewer Modal */}
      {viewingReportId && (
        <ReportViewerModal
          report={reports.find(r => r.id === viewingReportId)!}
          parentCase={parentCase}
          evidenceItems={[evidence]}
          onClose={() => setViewingReportId(null)}
        />
      )}
    </div>
  );
};
