import React from 'react';
import { 
  X, 
  Printer, 
  Download, 
  ShieldCheck, 
  FileCheck, 
  FileText, 
  Calendar, 
  CheckCircle2, 
  AlertOctagon,
  Building2,
  Lock
} from 'lucide-react';
import { Report, Evidence, Case, AuditEvent } from '../../types';
import { HashDisplay } from '../common/HashDisplay';

interface ReportViewerModalProps {
  report: Report;
  parentCase?: Case;
  evidenceItems: Evidence[];
  onClose: () => void;
}

export const ReportViewerModal: React.FC<ReportViewerModalProps> = ({
  report,
  parentCase,
  evidenceItems,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const handleExportJSON = () => {
    const payload = {
      platform: 'ChainShield Digital Evidence Integrity Platform',
      version: 'v2.4.0',
      reportNumber: report.reportNumber,
      title: report.title,
      reportType: report.reportType,
      caseNumber: report.caseNumber,
      caseDetails: parentCase,
      timestamp: report.timestamp,
      certifiedBy: report.generatorName,
      evidenceCertified: evidenceItems.map(e => ({
        evidenceId: e.id,
        filename: e.filename,
        sha256: e.sha256,
        currentSha256: e.currentSha256,
        integrityStatus: e.integrityStatus,
        offChainVaultRef: e.encryptedStorageReference,
        encryptionAlgorithm: e.encryptionAlgorithm,
        blockchainAnchorId: e.blockchainAnchorId,
      })),
      findings: report.findings,
      disclaimer: 'ChainShield provides a verifiable digital chain of custody by cryptographically fingerprinting evidence and anchoring its integrity record to a blockchain while keeping the underlying evidence encrypted and off-chain. Designed to support evidence integrity, accountability, and auditability.',
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.reportNumber}_integrity_certificate.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white animate-in fade-in">
      <div className="w-full max-w-4xl bg-[#0a0e16] border border-slate-700 rounded-xl shadow-2xl flex flex-col my-8 print:border-none print:shadow-none print:m-0 print:bg-white print:text-black">
        {/* Modal Controls Header (Hidden in Print) */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
              OFFICIAL CERTIFICATION
            </span>
            <span className="text-sm font-semibold text-slate-200">{report.reportNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-200 text-xs font-medium hover:bg-slate-700 flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-blue-400" />
              <span>Print / Export PDF</span>
            </button>
            <button
              onClick={handleExportJSON}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-slate-200 text-xs font-medium hover:bg-slate-700 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export Raw JSON</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Forensic Document Body */}
        <div className="p-10 space-y-8 bg-[#090d15] print:bg-white print:text-black print:p-6 text-slate-100 font-sans">
          {/* Document Header */}
          <div className="flex items-start justify-between border-b border-slate-800 pb-6 print:border-slate-300">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 print:text-black">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-wider font-sans text-slate-100 print:text-black">
                    CHAINSHIELD FORENSIC REPOSITORY
                  </h1>
                  <p className="text-xs uppercase font-mono tracking-widest text-slate-400 print:text-slate-600">
                    Digital Evidence Integrity & Chain-of-Custody Certification
                  </p>
                </div>
              </div>
            </div>

            <div className="text-right text-xs font-mono space-y-1">
              <p className="text-slate-400 print:text-slate-600">Document ID: <strong className="text-slate-200 print:text-black">{report.reportNumber}</strong></p>
              <p className="text-slate-400 print:text-slate-600">Generated: <span className="text-slate-200 print:text-black">{new Date(report.timestamp).toUTCString()}</span></p>
              <p className="text-slate-400 print:text-slate-600">Classification: <span className="text-rose-400 font-semibold print:text-black">PRIVILEGED & CONFIDENTIAL</span></p>
            </div>
          </div>

          {/* Incident Docket Information */}
          <div className="rounded-lg border border-slate-800 print:border-slate-300 bg-slate-900/40 print:bg-slate-50 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700 font-mono">
              Investigation Docket Reference
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-400 print:text-slate-500 block">Case Docket:</span>
                <strong className="text-blue-400 text-sm print:text-blue-800">{report.caseNumber}</strong>
              </div>
              <div>
                <span className="text-slate-400 print:text-slate-500 block">Incident Classification:</span>
                <span className="text-slate-200 print:text-black">{parentCase?.type || 'Cyber Incident'}</span>
              </div>
              <div>
                <span className="text-slate-400 print:text-slate-500 block">Severity Level:</span>
                <span className="text-slate-200 print:text-black">{parentCase?.severity || 'High'}</span>
              </div>
              <div>
                <span className="text-slate-400 print:text-slate-500 block">Certified Investigator:</span>
                <span className="text-slate-200 print:text-black">{report.generatorName}</span>
              </div>
            </div>
            {parentCase && (
              <p className="text-xs text-slate-300 print:text-slate-700 pt-2 border-t border-slate-800/80 print:border-slate-200">
                <strong>Docket Summary:</strong> {parentCase.description}
              </p>
            )}
          </div>

          {/* Executive Summary */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700 font-mono">
              Integrity Audit Summary
            </h3>
            <p className="text-xs leading-relaxed text-slate-300 print:text-slate-800">
              {report.summary}
            </p>
          </div>

          {/* Evidence Inventory & Cryptographic Anchors */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700 font-mono">
              Certified Digital Evidence Inventory ({evidenceItems.length} Items)
            </h3>

            <div className="rounded-lg border border-slate-800 print:border-slate-300 overflow-hidden divide-y divide-slate-800 print:divide-slate-200">
              {evidenceItems.map(e => (
                <div key={e.id} className="p-4 bg-charcoal-900/60 print:bg-white text-xs font-mono space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-200 print:text-black text-sm">{e.filename}</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      e.integrityStatus === 'VERIFIED'
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-500/40 print:text-emerald-800'
                        : 'bg-rose-950 text-rose-300 border-rose-500/40 print:text-rose-800'
                    }`}>
                      {e.integrityStatus === 'VERIFIED' ? '✓ INTEGRITY VERIFIED (MATCH)' : '⚠ INTEGRITY MISMATCH DETECTED'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-slate-400 print:text-slate-600">
                    <div>
                      <span>Size: </span>
                      <strong className="text-slate-300 print:text-black">{(e.size / 1024 / 1024).toFixed(2)} MB</strong>
                    </div>
                    <div>
                      <span>Type: </span>
                      <strong className="text-slate-300 print:text-black">{e.evidenceType}</strong>
                    </div>
                  </div>

                  <div className="p-2.5 rounded bg-black/40 print:bg-slate-100 border border-slate-800 print:border-slate-300 space-y-1 text-[11px]">
                    <div className="break-all">
                      <span className="text-slate-400 print:text-slate-600">SHA-256 Fingerprint: </span>
                      <code className="text-emerald-400 print:text-black font-bold">{e.sha256}</code>
                    </div>
                    {e.blockchainAnchorId && (
                      <div className="break-all">
                        <span className="text-slate-400 print:text-slate-600">Blockchain Anchor Ledger: </span>
                        <code className="text-blue-300 print:text-blue-800">Local EVM Contract (Chain 31337) • Anchor ID: {e.blockchainAnchorId}</code>
                      </div>
                    )}
                    <div className="break-all">
                      <span className="text-slate-400 print:text-slate-600">Encrypted Off-Chain Vault Ref: </span>
                      <code className="text-slate-300 print:text-slate-700">{e.encryptedStorageReference}</code>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Findings */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-slate-700 font-mono">
              Audit Findings & Attestations
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-300 print:text-slate-700 list-disc pl-5">
              {report.findings.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>

          {/* Legal Positioning Disclaimer (As instructed by Section 43) */}
          <div className="p-4 rounded-lg bg-slate-900/40 print:bg-slate-100 border border-slate-800 print:border-slate-300 text-[11px] text-slate-400 print:text-slate-600 space-y-1">
            <p className="font-semibold text-slate-300 print:text-slate-800 font-mono">
              CRYPTOGRAPHIC INTEGRITY & LEGAL ATTRIBUTION STATEMENT
            </p>
            <p className="leading-relaxed">
              "ChainShield provides a verifiable digital chain of custody by cryptographically fingerprinting evidence and anchoring its integrity record to a blockchain while keeping the underlying evidence encrypted and off-chain. Designed to support evidence integrity, accountability and auditability."
            </p>
          </div>

          {/* Signatures & Certification Block */}
          <div className="pt-8 border-t border-slate-800 print:border-slate-300 grid grid-cols-2 gap-8 text-xs font-mono">
            <div>
              <p className="text-slate-400 print:text-slate-500 mb-6">CERTIFIED FORENSIC EXAMINER:</p>
              <div className="border-b border-slate-700 print:border-black pb-1">
                <span className="font-bold text-slate-200 print:text-black">{report.generatorName}</span>
              </div>
              <p className="text-[10px] text-slate-500 print:text-slate-600 mt-1">Lead DFIR Investigator / Digital Forensics Unit</p>
            </div>

            <div>
              <p className="text-slate-400 print:text-slate-500 mb-6">CRYPTOGRAPHIC ATTESTATION KEY:</p>
              <div className="border-b border-slate-700 print:border-black pb-1">
                <code className="text-[11px] text-blue-400 print:text-blue-900">0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</code>
              </div>
              <p className="text-[10px] text-slate-500 print:text-slate-600 mt-1">Timestamp: {new Date(report.timestamp).toISOString()}</p>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-end print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
          >
            Close Document
          </button>
        </div>
      </div>
    </div>
  );
};
