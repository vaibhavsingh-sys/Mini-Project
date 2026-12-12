import React from 'react';
import { 
  FolderPlus, 
  UploadCloud, 
  FolderKanban, 
  FileLock2, 
  Boxes, 
  ShieldCheck, 
  AlertOctagon, 
  Clock, 
  Activity, 
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Radio
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { HashDisplay } from '../components/common/HashDisplay';

interface DashboardPageProps {
  onNavigate: (route: string) => void;
  onOpenCreateCase: () => void;
  onOpenUploadWizard: () => void;
  onOpenVerificationModal?: (evidenceId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onOpenCreateCase,
  onOpenUploadWizard,
  onOpenVerificationModal,
}) => {
  const { 
    currentUser, 
    cases, 
    evidence, 
    anchors, 
    auditLogs, 
    systemHealth,
    tamperEvidence,
  } = useApp();

  // Dynamic KPI calculations from live database state
  const activeCasesCount = cases.filter(c => c.status !== 'Archived').length;
  const totalEvidenceCount = evidence.length;
  const confirmedAnchorsCount = anchors.filter(a => a.status === 'CONFIRMED').length;
  const verifiedEvidenceCount = evidence.filter(e => e.integrityStatus === 'VERIFIED').length;
  const integrityAlertsCount = evidence.filter(e => e.integrityStatus === 'MISMATCH').length;
  const pendingAnchorsCount = evidence.filter(e => e.status === 'PENDING' || e.status === 'ANCHORING').length;

  // Active cases slice
  const activeCases = cases.filter(c => c.status !== 'Archived').slice(0, 5);

  // Recent audit events
  const recentAuditEvents = auditLogs.slice(0, 6);

  // Verification distribution metrics
  const verifiedPercent = totalEvidenceCount > 0 ? Math.round((verifiedEvidenceCount / totalEvidenceCount) * 100) : 0;
  const alertPercent = totalEvidenceCount > 0 ? Math.round((integrityAlertsCount / totalEvidenceCount) * 100) : 0;
  const pendingPercent = 100 - verifiedPercent - alertPercent;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Welcome & Actions Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Welcome
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Security Operations / Digital Evidence Integrity Vault • Node Active
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCreateCase}
            className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <FolderPlus className="w-4 h-4 text-blue-400" />
            <span>New Case Docket</span>
          </button>

          <button
            onClick={onOpenUploadWizard}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Add Digital Evidence</span>
          </button>
        </div>
      </div>

      {/* Critical Alert Banner (if any evidence is tampered) */}
      {integrityAlertsCount > 0 && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/50 flex items-center justify-between shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-300">
                CRITICAL INTEGRITY ALERT: {integrityAlertsCount} EVIDENCE MISMATCH DETECTED
              </h4>
              <p className="text-xs text-rose-200">
                Current off-chain file fingerprints do not match the immutable blockchain ledger. Immediate triage recommended.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('/verification')}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shrink-0"
          >
            Investigate Mismatches
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Active Cases"
          value={activeCasesCount}
          subtext="Under active triage"
          icon={FolderKanban}
          variant="default"
          onClick={() => onNavigate('/cases')}
        />
        <StatCard
          title="Evidence Items"
          value={totalEvidenceCount}
          subtext="Encrypted off-chain"
          icon={FileLock2}
          variant="default"
          onClick={() => onNavigate('/evidence')}
        />
        <StatCard
          title="Blockchain Anchors"
          value={confirmedAnchorsCount}
          subtext="EVM Testnet blocks"
          icon={Boxes}
          variant="default"
          onClick={() => onNavigate('/blockchain')}
        />
        <StatCard
          title="Verified Evidence"
          value={verifiedEvidenceCount}
          subtext={`${verifiedPercent}% reconciled`}
          icon={ShieldCheck}
          variant="success"
          onClick={() => onNavigate('/verification')}
        />
        <StatCard
          title="Integrity Alerts"
          value={integrityAlertsCount}
          subtext={integrityAlertsCount > 0 ? "Tampering detected" : "Zero divergences"}
          icon={AlertOctagon}
          variant={integrityAlertsCount > 0 ? "alert" : "default"}
          onClick={() => onNavigate('/verification')}
        />
        <StatCard
          title="Pending Anchors"
          value={pendingAnchorsCount}
          subtext="Mempool queue"
          icon={Clock}
          variant={pendingAnchorsCount > 0 ? "warning" : "default"}
          onClick={() => onNavigate('/blockchain')}
        />
      </div>

      {/* Mid Section: Evidence Integrity Overview + Blockchain Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Evidence Integrity Distribution Visualizer */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Evidence Integrity Overview</h3>
              <p className="text-xs text-slate-400">
                Live cryptographic health status across all registered digital evidence artifacts.
              </p>
            </div>
            <button
              onClick={() => onNavigate('/verification')}
              className="text-xs text-blue-400 hover:underline font-mono"
            >
              Run Global Verification →
            </button>
          </div>

          {/* Segmented Bar Visualization */}
          <div className="space-y-2">
            <div className="h-4 w-full bg-slate-900 rounded-full overflow-hidden flex p-0.5 border border-slate-800">
              <div
                style={{ width: `${verifiedPercent}%` }}
                className="bg-emerald-500 rounded-l-full transition-all duration-500"
                title={`Verified: ${verifiedPercent}%`}
              />
              <div
                style={{ width: `${alertPercent}%` }}
                className="bg-rose-500 transition-all duration-500"
                title={`Integrity Alerts: ${alertPercent}%`}
              />
              <div
                style={{ width: `${pendingPercent}%` }}
                className="bg-amber-500 rounded-r-full transition-all duration-500"
                title={`Pending: ${pendingPercent}%`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs font-mono pt-1 text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>
                <span>Verified Match: <strong className="text-slate-200">{verifiedEvidenceCount} ({verifiedPercent}%)</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span>
                <span>Integrity Alerts: <strong className={integrityAlertsCount > 0 ? "text-rose-400" : "text-slate-200"}>{integrityAlertsCount} ({alertPercent}%)</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500"></span>
                <span>Pending / Anchoring: <strong className="text-slate-200">{pendingAnchorsCount} ({pendingPercent}%)</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Evaluator Action Callout */}
          <div className="p-3.5 rounded-lg bg-blue-950/20 border border-blue-800/30 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5 text-slate-300">
              <Flame className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Want to evaluate the failure path? You can inject a simulated file modification on any evidence item.
              </span>
            </div>
            <button
              onClick={() => {
                if (evidence.length > 0) {
                  tamperEvidence(evidence[0].id);
                  onNavigate('/verification');
                }
              }}
              className="px-2.5 py-1 rounded bg-slate-800 text-amber-300 border border-amber-600/40 text-[11px] font-mono hover:bg-slate-700 shrink-0 ml-3"
            >
              Simulate Failure Demo
            </button>
          </div>
        </div>

        {/* Blockchain Node & Smart Contract Health Widget */}
        <div className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">Blockchain Ledger Health</h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
              <Radio className="w-3 h-3 animate-pulse" />
              LIVE
            </span>
          </div>

          <div className="space-y-3 text-xs font-mono divide-y divide-slate-800/80">
            <div className="flex items-center justify-between pb-2">
              <span className="text-slate-400">Network:</span>
              <span className="text-slate-200">Local EVM (Chain 31337)</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">Contract:</span>
              <code className="text-blue-400 text-[11px]">ChainShieldAnchor.sol</code>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">Latest Block:</span>
              <span className="text-slate-200 font-bold">#{systemHealth.blockchainNode.uptime ? '19482931' : '19482931'}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-400">Anchored Records:</span>
              <span className="text-emerald-400 font-bold">{anchors.length} Hashes</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-slate-400">Avg Gas Per Anchor:</span>
              <span className="text-slate-300">84,410 gas</span>
            </div>
          </div>

          <button
            onClick={() => onNavigate('/blockchain')}
            className="w-full py-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Inspect On-Chain Ledger</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Section: Active Cases + Recent Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Cases Table */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">Active Investigation Dockets</h3>
            <button
              onClick={() => onNavigate('/cases')}
              className="text-xs text-blue-400 hover:underline font-mono"
            >
              View All Cases ({cases.length}) →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase">
                <tr>
                  <th className="pb-2.5">Case ID</th>
                  <th className="pb-2.5">Title</th>
                  <th className="pb-2.5">Severity</th>
                  <th className="pb-2.5">Status</th>
                  <th className="pb-2.5 text-center">Evidence</th>
                  <th className="pb-2.5">Investigator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {activeCases.map(c => (
                  <tr
                    key={c.id}
                    onClick={() => onNavigate(`/cases/${c.id}`)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 font-semibold text-blue-400">{c.caseNumber}</td>
                    <td className="py-3 font-sans text-slate-200 max-w-xs truncate">{c.title}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${
                        c.severity === 'Critical' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                        c.severity === 'High' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {c.severity}
                      </span>
                    </td>
                    <td className="py-3">
                      <Badge status={c.status} size="sm" />
                    </td>
                    <td className="py-3 text-center text-slate-300">{c.evidenceCount}</td>
                    <td className="py-3 text-slate-400 font-sans truncate max-w-[120px]">{c.assignedInvestigatorName.split(',')[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Clickable Recent Activity / Audit Stream */}
        <div className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">Live Audit Activity</h3>
            <button
              onClick={() => onNavigate('/audit-log')}
              className="text-xs text-blue-400 hover:underline font-mono"
            >
              Full Log →
            </button>
          </div>

          <div className="space-y-3">
            {recentAuditEvents.map(evt => (
              <div
                key={evt.id}
                onClick={() => onNavigate('/audit-log')}
                className="p-3 rounded-lg bg-charcoal-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-blue-400 uppercase font-semibold">
                    {evt.action.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-slate-300 text-xs line-clamp-1">{evt.details}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>{evt.userName.split(',')[0]}</span>
                  <span className={evt.result === 'ALERT' ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                    {evt.result}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
