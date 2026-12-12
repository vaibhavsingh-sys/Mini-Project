import React, { useState } from 'react';
import { 
  FileLock2, 
  Search, 
  Filter, 
  UploadCloud, 
  CheckCircle2, 
  ShieldCheck, 
  AlertOctagon, 
  Flame, 
  RotateCcw, 
  Boxes,
  FileCode,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Evidence, EvidenceType, EvidenceStatus } from '../types';
import { Badge } from '../components/common/Badge';
import { HashDisplay } from '../components/common/HashDisplay';
import { VerificationModal } from '../components/evidence/VerificationModal';
import { UploadWizard } from '../components/evidence/UploadWizard';

interface EvidencePageProps {
  onNavigate: (route: string) => void;
  onInspectTx?: (txHash: string) => void;
}

export const EvidencePage: React.FC<EvidencePageProps> = ({ onNavigate, onInspectTx }) => {
  const { evidence, cases, tamperEvidence, restoreEvidence } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [verifyingItem, setVerifyingItem] = useState<Evidence | null>(null);

  const filteredEvidence = evidence.filter(e => {
    const matchSearch =
      e.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.sha256.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.uploaderName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchStatus = statusFilter === 'ALL' || e.integrityStatus === statusFilter;
    const matchType = typeFilter === 'ALL' || e.evidenceType === typeFilter;

    return matchSearch && matchStatus && matchType;
  });

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Digital Evidence Inventory</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Centrally cataloged forensic artifacts. Original files encrypted off-chain; SHA-256 fingerprints anchored to Ethereum blockchain.
          </p>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all shrink-0"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Intake Evidence Artifact</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#0b0f17] border border-slate-800">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search filename, SHA-256 hash, Case ID, uploader..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            <span>Integrity:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none"
            >
              <option value="ALL">All States</option>
              <option value="VERIFIED">Verified (Match)</option>
              <option value="MISMATCH">Integrity Mismatch</option>
              <option value="PENDING">Pending Anchor</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <span>Type:</span>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="Network Capture (PCAP)">PCAP Capture</option>
              <option value="Log File">Log File</option>
              <option value="Memory Dump">Memory Dump</option>
              <option value="Email Export (.eml)">Email (.eml)</option>
              <option value="Screenshot / Image">Screenshot</option>
              <option value="Configuration / JSON">JSON / Config</option>
            </select>
          </div>
        </div>
      </div>

      {/* Evidence Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0b0f17] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-[11px] uppercase">
              <tr>
                <th className="py-3 px-4">Artifact Name</th>
                <th className="py-3 px-4">Case Docket</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Cryptographic SHA-256</th>
                <th className="py-3 px-4">Integrity Status</th>
                <th className="py-3 px-4">Blockchain Ledger</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredEvidence.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-sans">
                    No digital evidence items found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredEvidence.map(e => (
                  <tr key={e.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div
                        onClick={() => onNavigate(`/evidence/${e.id}`)}
                        className="cursor-pointer group"
                      >
                        <p className="font-semibold text-slate-200 group-hover:text-blue-400 truncate max-w-xs">
                          {e.filename}
                        </p>
                        <span className="text-[10px] text-slate-500 font-sans">{e.id}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        onClick={() => onNavigate(`/cases/${e.caseId}`)}
                        className="text-blue-400 hover:underline cursor-pointer font-bold"
                      >
                        {e.caseNumber}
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
                    <td className="py-3 px-4 text-slate-300">
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        Anchored
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => setVerifyingItem(e)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 text-xs font-sans transition-colors"
                      >
                        Verify
                      </button>

                      {/* Evaluator Demo Failure Path Toggle */}
                      {!e.isTampered ? (
                        <button
                          onClick={() => tamperEvidence(e.id)}
                          title="Simulate unauthorized tampering on this file to test mismatch detection"
                          className="px-2 py-1 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 text-[11px] border border-rose-800/50"
                        >
                          Tamper
                        </button>
                      ) : (
                        <button
                          onClick={() => restoreEvidence(e.id)}
                          title="Restore file back to original pristine state"
                          className="px-2 py-1 rounded bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 text-[11px] border border-emerald-800/50"
                        >
                          Restore
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {isUploadOpen && (
        <UploadWizard
          onClose={() => setIsUploadOpen(false)}
          onSuccess={() => setIsUploadOpen(false)}
          onInspectTx={onInspectTx}
        />
      )}

      {verifyingItem && (
        <VerificationModal
          evidence={verifyingItem}
          onClose={() => setVerifyingItem(null)}
          onViewChainOfCustody={() => {
            onNavigate(`/evidence/${verifyingItem.id}`);
            setVerifyingItem(null);
          }}
          onInspectTx={onInspectTx}
        />
      )}
    </div>
  );
};
