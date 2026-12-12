import React, { useState } from 'react';
import { 
  ArrowLeft, 
  UploadCloud, 
  CheckCircle2, 
  FileText, 
  Archive, 
  ShieldAlert, 
  Clock, 
  FolderKanban, 
  History, 
  Boxes, 
  Activity, 
  Tag, 
  Calendar, 
  User, 
  FileCode,
  Flame,
  RotateCcw
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge } from '../components/common/Badge';
import { HashDisplay } from '../components/common/HashDisplay';
import { ChainOfCustodyTimeline } from '../components/evidence/ChainOfCustodyTimeline';
import { UploadWizard } from '../components/evidence/UploadWizard';
import { VerificationModal } from '../components/evidence/VerificationModal';
import { ReportViewerModal } from '../components/reports/ReportViewerModal';
import { Evidence } from '../types';

interface CaseDetailPageProps {
  caseId: string;
  onNavigate: (route: string) => void;
  onInspectTx?: (txHash: string) => void;
}

type TabType = 'overview' | 'evidence' | 'timeline' | 'coc' | 'verification' | 'activity' | 'reports';

export const CaseDetailPage: React.FC<CaseDetailPageProps> = ({
  caseId,
  onNavigate,
  onInspectTx,
}) => {
  const { 
    getCaseById, 
    evidence, 
    auditLogs, 
    reports, 
    updateCaseStatus, 
    archiveCase, 
    tamperEvidence, 
    restoreEvidence,
    generateReport 
  } = useApp();

  const caseData = getCaseById(caseId);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [verifyingEvidence, setVerifyingEvidence] = useState<Evidence | null>(null);
  const [viewingReportId, setViewingReportId] = useState<string | null>(null);

  if (!caseData) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-slate-400">Case docket not found.</p>
        <button
          onClick={() => onNavigate('/cases')}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
        >
          Return to Cases
        </button>
      </div>
    );
  }

  const caseEvidence = evidence.filter(e => e.caseId === caseData.id || e.caseNumber === caseData.caseNumber);
  const caseAuditEvents = auditLogs.filter(a => a.caseId === caseData.id || a.resourceName.includes(caseData.caseNumber));
  const caseReports = reports.filter(r => r.caseId === caseData.id || r.caseNumber === caseData.caseNumber);

  // Statistics
  const verifiedCount = caseEvidence.filter(e => e.integrityStatus === 'VERIFIED').length;
  const mismatchCount = caseEvidence.filter(e => e.integrityStatus === 'MISMATCH').length;
  const pendingCount = caseEvidence.filter(e => e.status === 'PENDING' || e.status === 'ANCHORING').length;

  const handleVerifyAll = () => {
    if (caseEvidence.length > 0) {
      setVerifyingEvidence(caseEvidence[0]);
    }
  };

  const handleGenerateCaseReport = async () => {
    const rpt = await generateReport({
      caseId: caseData.id,
      reportType: 'CASE_SUMMARY',
      title: `Forensic Case Dossier & Chain of Custody — ${caseData.caseNumber}`,
      evidenceIds: caseEvidence.map(e => e.id),
      summary: `Comprehensive digital evidence dossier for docket ${caseData.caseNumber}: ${caseData.title}. Total of ${caseEvidence.length} digital evidence artifacts inventoried and cryptographically audited against blockchain ledger anchors.`,
    });
    setViewingReportId(rpt.id);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Back Nav & Case Header */}
      <div>
        <button
          onClick={() => onNavigate('/cases')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 font-mono mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Investigation Dockets</span>
        </button>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-xl bg-[#0b0f17] border border-slate-800 shadow-xl">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-base font-bold text-blue-400 tracking-wider">
                {caseData.caseNumber}
              </span>
              <Badge status={caseData.status} size="md" />
              <span className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                caseData.severity === 'Critical' ? 'bg-rose-950 text-rose-300 border-rose-800' :
                caseData.severity === 'High' ? 'bg-amber-950 text-amber-300 border-amber-800' :
                'bg-slate-900 text-slate-300 border-slate-700'
              }`}>
                {caseData.severity} Severity
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {caseData.type}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-100">{caseData.title}</h1>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">{caseData.description}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/20"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Add Evidence</span>
            </button>

            <button
              onClick={handleVerifyAll}
              className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Verify Integrity</span>
            </button>

            <button
              onClick={handleGenerateCaseReport}
              className="px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-purple-400" />
              <span>Generate Report</span>
            </button>

            {caseData.status !== 'Archived' && (
              <button
                onClick={() => archiveCase(caseData.id)}
                title="Archive case docket"
                className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              >
                <Archive className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Case Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 text-xs font-mono">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'evidence', label: `Evidence (${caseEvidence.length})` },
          { id: 'coc', label: 'Chain of Custody' },
          { id: 'activity', label: `Audit Trail (${caseAuditEvents.length})` },
          { id: 'reports', label: `Reports (${caseReports.length})` },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as TabType)}
            className={`py-3 px-4 border-b-2 font-medium transition-colors ${
              activeTab === t.id
                ? 'border-blue-500 text-blue-400 font-semibold bg-blue-600/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Integrity Metric Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#0b0f17] border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 block uppercase">Total Artifacts</span>
              <p className="text-2xl font-bold font-mono text-slate-100 mt-1">{caseEvidence.length}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0b0f17] border border-emerald-500/20">
              <span className="text-[11px] font-mono text-slate-400 block uppercase">Verified (Match)</span>
              <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">{verifiedCount}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0b0f17] border border-rose-500/30">
              <span className="text-[11px] font-mono text-slate-400 block uppercase">Integrity Alerts</span>
              <p className={`text-2xl font-bold font-mono mt-1 ${mismatchCount > 0 ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`}>
                {mismatchCount}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#0b0f17] border border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 block uppercase">Pending Anchors</span>
              <p className="text-2xl font-bold font-mono text-amber-400 mt-1">{pendingCount}</p>
            </div>
          </div>

          {/* Metadata & Case Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-200">Docket Metadata</h3>
              <div className="space-y-2.5 text-xs font-mono divide-y divide-slate-800/80">
                <div className="flex items-center justify-between pt-1">
                  <span className="text-slate-400">Assigned Investigator:</span>
                  <span className="text-slate-200">{caseData.assignedInvestigatorName}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">Incident Start:</span>
                  <span className="text-slate-200">{new Date(caseData.incidentStartDate).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">Docket Docket Opened:</span>
                  <span className="text-slate-200">{new Date(caseData.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">Last Modified:</span>
                  <span className="text-slate-200">{new Date(caseData.updatedAt).toLocaleString()}</span>
                </div>
              </div>

              <div>
                <span className="text-xs font-mono text-slate-400 block mb-2">Investigation Tags:</span>
                <div className="flex flex-wrap gap-1.5">
                  {caseData.tags.map((t, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-mono">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Evidence Preview */}
            <div className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-200">Evidence Inventory</h3>
                <button onClick={() => setActiveTab('evidence')} className="text-xs text-blue-400 hover:underline font-mono">
                  View Full Table →
                </button>
              </div>

              <div className="space-y-2">
                {caseEvidence.length === 0 ? (
                  <p className="text-xs text-slate-400">No evidence attached yet.</p>
                ) : (
                  caseEvidence.map(e => (
                    <div
                      key={e.id}
                      onClick={() => onNavigate(`/evidence/${e.id}`)}
                      className="p-3 rounded-lg bg-charcoal-900 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors flex items-center justify-between text-xs font-mono"
                    >
                      <div className="flex items-center gap-2">
                        <FileCode className="w-4 h-4 text-blue-400" />
                        <span className="text-slate-200 truncate max-w-xs">{e.filename}</span>
                      </div>
                      <Badge status={e.integrityStatus} size="sm" />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. EVIDENCE TABLE */}
      {activeTab === 'evidence' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">Digital Evidence for {caseData.caseNumber}</h3>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Intake New Artifact</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0b0f17] overflow-hidden">
            <table className="w-full text-left text-xs font-mono">
              <thead className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-[11px] uppercase">
                <tr>
                  <th className="py-3 px-4">Artifact</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">SHA-256 Fingerprint</th>
                  <th className="py-3 px-4">Integrity</th>
                  <th className="py-3 px-4">Blockchain</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {caseEvidence.map(e => (
                  <tr key={e.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-200">
                      <span
                        onClick={() => onNavigate(`/evidence/${e.id}`)}
                        className="hover:text-blue-400 cursor-pointer"
                      >
                        {e.filename}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">{e.evidenceType}</td>
                    <td className="py-3 px-4 text-slate-400">{(e.size / 1024 / 1024).toFixed(2)} MB</td>
                    <td className="py-3 px-4">
                      <HashDisplay hash={e.sha256} truncate={true} length={8} />
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={e.integrityStatus} size="sm" />
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-emerald-400">Anchored</span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => setVerifyingEvidence(e)}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 text-[11px]"
                      >
                        Audit Verify
                      </button>
                      {!e.isTampered ? (
                        <button
                          onClick={() => tamperEvidence(e.id)}
                          title="Simulate tamper on this file to test mismatch detection"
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. CHAIN OF CUSTODY */}
      {activeTab === 'coc' && (
        <div className="p-6 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-6">
          {caseEvidence.length === 0 ? (
            <p className="text-xs text-slate-400">No evidence items to construct chain of custody.</p>
          ) : (
            <ChainOfCustodyTimeline
              evidence={caseEvidence[0]}
              auditEvents={caseAuditEvents}
              onInspectTx={onInspectTx}
            />
          )}
        </div>
      )}

      {/* 4. AUDIT ACTIVITY */}
      {activeTab === 'activity' && (
        <div className="rounded-xl border border-slate-800 bg-[#0b0f17] overflow-hidden">
          <div className="p-4 border-b border-slate-800 text-xs font-bold text-slate-200">
            Audit Events for Docket {caseData.caseNumber}
          </div>
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-[11px] uppercase">
              <tr>
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-4">Details</th>
                <th className="py-2.5 px-4">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {caseAuditEvents.map(evt => (
                <tr key={evt.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 px-4 text-slate-400">{new Date(evt.timestamp).toLocaleString()}</td>
                  <td className="py-2.5 px-4 font-bold text-blue-400">{evt.action}</td>
                  <td className="py-2.5 px-4 text-slate-300">{evt.userName}</td>
                  <td className="py-2.5 px-4 text-slate-300 max-w-md truncate">{evt.details}</td>
                  <td className="py-2.5 px-4">
                    <span className={evt.result === 'ALERT' ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                      {evt.result}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200">Generated Integrity Reports</h3>
            <button
              onClick={handleGenerateCaseReport}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Generate New Report</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {caseReports.map(rpt => (
              <div
                key={rpt.id}
                onClick={() => setViewingReportId(rpt.id)}
                className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-blue-400 font-bold">{rpt.reportNumber}</span>
                  <span className="text-[10px] font-mono text-slate-400">{new Date(rpt.timestamp).toLocaleDateString()}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-100">{rpt.title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2">{rpt.summary}</p>
                <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span>Certified By: {rpt.generatorName}</span>
                  <span className="text-blue-400 font-semibold">View PDF / Print →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Wizard Modal */}
      {isUploadOpen && (
        <UploadWizard
          initialCaseId={caseData.id}
          onClose={() => setIsUploadOpen(false)}
          onSuccess={() => setIsUploadOpen(false)}
          onInspectTx={onInspectTx}
        />
      )}

      {/* Verification Modal */}
      {verifyingEvidence && (
        <VerificationModal
          evidence={verifyingEvidence}
          onClose={() => setVerifyingEvidence(null)}
          onInspectTx={onInspectTx}
        />
      )}

      {/* Report Viewer Modal */}
      {viewingReportId && (
        <ReportViewerModal
          report={reports.find(r => r.id === viewingReportId)!}
          parentCase={caseData}
          evidenceItems={caseEvidence}
          onClose={() => setViewingReportId(null)}
        />
      )}
    </div>
  );
};
