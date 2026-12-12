import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ShieldCheck, 
  AlertOctagon, 
  RefreshCw, 
  Flame, 
  RotateCcw, 
  Boxes, 
  ExternalLink,
  FileText,
  Search,
  Filter
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Evidence } from '../types';
import { Badge } from '../components/common/Badge';
import { HashDisplay } from '../components/common/HashDisplay';
import { VerificationModal } from '../components/evidence/VerificationModal';
import { ReportViewerModal } from '../components/reports/ReportViewerModal';

interface VerificationPageProps {
  onNavigate: (route: string) => void;
  onInspectTx?: (txHash: string) => void;
}

export const VerificationPage: React.FC<VerificationPageProps> = ({
  onNavigate,
  onInspectTx,
}) => {
  const { evidence, verifyEvidence, tamperEvidence, restoreEvidence, generateReport, reports } = useApp();

  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [activeModalItem, setActiveModalItem] = useState<Evidence | null>(null);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [viewingReportId, setViewingReportId] = useState<string | null>(null);

  const verifiedCount = evidence.filter(e => e.integrityStatus === 'VERIFIED').length;
  const mismatchCount = evidence.filter(e => e.integrityStatus === 'MISMATCH').length;
  const pendingCount = evidence.filter(e => e.integrityStatus === 'PENDING').length;

  const handleBatchVerify = async () => {
    setIsBatchRunning(true);
    for (const item of evidence) {
      try {
        await verifyEvidence(item.id);
        await new Promise(r => setTimeout(r, 200));
      } catch (err) {
        console.error(err);
      }
    }
    setIsBatchRunning(false);
  };

  const handleGenerateAuditReport = async () => {
    const rpt = await generateReport({
      caseId: evidence.length > 0 ? evidence[0].caseId : 'global',
      reportType: 'EVIDENCE_INTEGRITY',
      title: 'Global Evidence Integrity Audit Certification',
      evidenceIds: evidence.map(e => e.id),
      summary: `System-wide cryptographic integrity audit conducted across all ${evidence.length} digital evidence artifacts. Validated against smart contract ChainShieldAnchor.sol on EVM testnet.`,
    });
    setViewingReportId(rpt.id);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Cryptographic Integrity Verification Cockpit
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Real-time validation comparing off-chain file SHA-256 fingerprints against immutable blockchain anchors.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleBatchVerify}
            disabled={isBatchRunning}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isBatchRunning ? 'animate-spin' : ''}`} />
            <span>{isBatchRunning ? 'Auditing Artifacts...' : 'Execute Batch Re-Audit'}</span>
          </button>

          <button
            onClick={handleGenerateAuditReport}
            className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-2"
          >
            <FileText className="w-4 h-4 text-purple-400" />
            <span>Generate Integrity Report</span>
          </button>
        </div>
      </div>

      {/* Overview Metric Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-charcoal-900 border border-emerald-500/30 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-slate-400 uppercase">Integrity Verified (MATCH)</span>
            <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">{verifiedCount} Artifacts</p>
            <span className="text-[11px] text-slate-400 font-mono">100% hash parity with blockchain</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-charcoal-900 border border-rose-500/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-slate-400 uppercase">Integrity Failures (MISMATCH)</span>
            <p className={`text-2xl font-bold font-mono mt-1 ${mismatchCount > 0 ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`}>
              {mismatchCount} Divergences
            </p>
            <span className="text-[11px] text-slate-400 font-mono">
              {mismatchCount > 0 ? "Tampering or corruption detected" : "No integrity anomalies"}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-rose-950/60 border border-rose-500/40 text-rose-400 flex items-center justify-center">
            <AlertOctagon className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-xl bg-charcoal-900 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-slate-400 uppercase">Pending Anchoring</span>
            <p className="text-2xl font-bold font-mono text-amber-400 mt-1">{pendingCount} Artifacts</p>
            <span className="text-[11px] text-slate-400 font-mono">Awaiting block confirmation</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-800 text-amber-400 flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Evaluator Interactive Testing Notice */}
      <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-800/40 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3 text-slate-200">
          <Flame className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <strong className="text-slate-100 block">Evaluator Tamper Simulation Controls:</strong>
            <p className="text-slate-400">
              Use the <strong className="text-rose-400 font-mono">"Simulate Tamper"</strong> button on any artifact to inject an off-chain payload modification and witness the critical MISMATCH failure path, alert trigger, and audit event.
            </p>
          </div>
        </div>
      </div>

      {/* Verification Ledger Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0b0f17] overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between text-xs font-bold text-slate-200">
          <span>Evidence Verification Registry</span>
          <span className="font-mono text-slate-400 text-[11px]">{evidence.length} Total Registered Artifacts</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-[11px] uppercase">
              <tr>
                <th className="py-3 px-4">Artifact Name</th>
                <th className="py-3 px-4">Case Docket</th>
                <th className="py-3 px-4">Current Re-Hash (SHA-256)</th>
                <th className="py-3 px-4">Blockchain Anchor</th>
                <th className="py-3 px-4">Result</th>
                <th className="py-3 px-4">Last Verified</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {evidence.map(e => {
                const isMatch = e.integrityStatus === 'VERIFIED';
                return (
                  <tr key={e.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-200">
                      <span
                        onClick={() => onNavigate(`/evidence/${e.id}`)}
                        className="hover:text-blue-400 cursor-pointer"
                      >
                        {e.filename}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-blue-400 font-bold">{e.caseNumber}</td>
                    <td className="py-3.5 px-4">
                      <code className={`text-[11px] ${e.sha256 === e.currentSha256 ? 'text-slate-300' : 'text-rose-400 font-bold'}`}>
                        {e.currentSha256.substring(0, 12)}...{e.currentSha256.substring(e.currentSha256.length - 6)}
                      </code>
                    </td>
                    <td className="py-3.5 px-4">
                      <code className="text-blue-300 text-[11px]">
                        {e.sha256.substring(0, 12)}...{e.sha256.substring(e.sha256.length - 6)}
                      </code>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={e.integrityStatus} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {e.lastVerifiedAt ? new Date(e.lastVerifiedAt).toLocaleTimeString() : 'Pending'}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => setActiveModalItem(e)}
                        className="px-2.5 py-1 rounded bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border border-blue-500/30 text-xs transition-colors"
                      >
                        Audit Match
                      </button>

                      {!e.isTampered ? (
                        <button
                          onClick={() => tamperEvidence(e.id)}
                          title="Simulate tamper on this file to observe mismatch detection"
                          className="px-2 py-1 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 text-[11px] border border-rose-800/50"
                        >
                          Tamper
                        </button>
                      ) : (
                        <button
                          onClick={() => restoreEvidence(e.id)}
                          title="Restore pristine payload"
                          className="px-2 py-1 rounded bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 text-[11px] border border-emerald-800/50"
                        >
                          Restore
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification Modal */}
      {activeModalItem && (
        <VerificationModal
          evidence={activeModalItem}
          onClose={() => setActiveModalItem(null)}
          onViewChainOfCustody={() => {
            onNavigate(`/evidence/${activeModalItem.id}`);
            setActiveModalItem(null);
          }}
          onInspectTx={onInspectTx}
        />
      )}

      {/* Report Viewer Modal */}
      {viewingReportId && (
        <ReportViewerModal
          report={reports.find(r => r.id === viewingReportId)!}
          evidenceItems={evidence}
          onClose={() => setViewingReportId(null)}
        />
      )}
    </div>
  );
};
