import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Download, 
  Printer, 
  ShieldCheck, 
  Calendar, 
  CheckCircle2, 
  ExternalLink,
  Layers,
  FileCheck2,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Report, ReportType } from '../types';
import { ReportViewerModal } from '../components/reports/ReportViewerModal';

interface ReportsPageProps {
  onNavigate: (route: string) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ onNavigate }) => {
  const { reports, cases, evidence, generateReport, getCaseById } = useApp();

  const [activeReport, setActiveReport] = useState<Report | null>(null);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);

  // Form state
  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases.length > 0 ? cases[0].id : '');
  const [reportType, setReportType] = useState<ReportType>('EVIDENCE_INTEGRITY');
  const [title, setTitle] = useState('Official Forensic Evidence Integrity Audit Certificate');
  const [summary, setSummary] = useState(
    'Formal cryptographic chain-of-custody verification report certifying that digital evidence hashes correspond to immutable Ethereum smart contract anchors with zero unauthorized tampering.'
  );

  const handleGenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCaseId) return;

    const caseItems = evidence.filter(ev => ev.caseId === selectedCaseId);
    const newReport = await generateReport({
      caseId: selectedCaseId,
      reportType,
      title,
      evidenceIds: caseItems.map(ev => ev.id),
      summary,
    });

    setIsGenerateOpen(false);
    setActiveReport(newReport);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Forensic Integrity & Chain-of-Custody Reports
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Generate verifiable legal-grade reports certifying digital evidence integrity and blockchain anchor records.
          </p>
        </div>

        <button
          onClick={() => setIsGenerateOpen(true)}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Generate New Certification Report</span>
        </button>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map(rpt => {
          const parentCase = getCaseById(rpt.caseId);
          const rptEvidence = evidence.filter(e => rpt.evidenceIds.includes(e.id));
          return (
            <div
              key={rpt.id}
              className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-blue-400 font-bold px-2 py-0.5 rounded bg-blue-950/60 border border-blue-800/40">
                    {rpt.reportNumber}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(rpt.timestamp).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-100 leading-snug">{rpt.title}</h3>

                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {rpt.summary}
                </p>

                <div className="p-2.5 rounded bg-charcoal-900 border border-slate-800 text-[11px] font-mono space-y-1 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Docket:</span>
                    <strong className="text-slate-200">{rpt.caseNumber}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Artifacts Certified:</span>
                    <strong className="text-emerald-400">{rpt.evidenceIds.length} Items</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Certifier:</span>
                    <span>{rpt.generatorName.split(',')[0]}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => setActiveReport(rpt)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Preview & PDF</span>
                </button>

                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  VERIFIED
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* GENERATE REPORT MODAL */}
      {isGenerateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-xl bg-[#0c1017] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                  NEW REPORT
                </span>
                <h3 className="text-base font-bold text-slate-100">Generate Evidence Certification Report</h3>
              </div>
              <button onClick={() => setIsGenerateOpen(false)} className="p-1 rounded text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                  Target Investigation Docket *
                </label>
                <select
                  value={selectedCaseId}
                  onChange={e => setSelectedCaseId(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none"
                >
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.caseNumber} — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                  Report Type *
                </label>
                <select
                  value={reportType}
                  onChange={e => setReportType(e.target.value as ReportType)}
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none"
                >
                  <option value="EVIDENCE_INTEGRITY">Evidence Integrity Report</option>
                  <option value="CHAIN_OF_CUSTODY">Chain-of-Custody Report</option>
                  <option value="CASE_SUMMARY">Case Summary Dossier</option>
                  <option value="AUDIT_LOG">Audit Verification Record</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                  Document Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:border-blue-500 focus:outline-none font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                  Executive Summary & Scope *
                </label>
                <textarea
                  rows={3}
                  required
                  value={summary}
                  onChange={e => setSummary(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:border-blue-500 focus:outline-none font-sans"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsGenerateOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/20"
                >
                  Generate & Compile Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Document Modal */}
      {activeReport && (
        <ReportViewerModal
          report={activeReport}
          parentCase={getCaseById(activeReport.caseId)}
          evidenceItems={evidence.filter(e => activeReport.evidenceIds.includes(e.id))}
          onClose={() => setActiveReport(null)}
        />
      )}
    </div>
  );
};
