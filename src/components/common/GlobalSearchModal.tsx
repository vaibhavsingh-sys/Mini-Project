import React, { useState } from 'react';
import { 
  Search, 
  FolderKanban, 
  FileLock2, 
  Boxes, 
  User, 
  X, 
  ArrowRight,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HashDisplay } from './HashDisplay';
import { Badge } from './Badge';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
  onInspectTx?: (txHash: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onInspectTx,
}) => {
  const { cases, evidence, anchors, users } = useApp();
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const matchedCases = q
    ? cases.filter(c =>
        c.caseNumber.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q)
      )
    : [];

  const matchedEvidence = q
    ? evidence.filter(e =>
        e.filename.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.sha256.toLowerCase().includes(q) ||
        e.caseNumber.toLowerCase().includes(q)
      )
    : [];

  const matchedAnchors = q
    ? anchors.filter(a =>
        a.transactionHash.toLowerCase().includes(q) ||
        a.evidenceId.toLowerCase().includes(q) ||
        a.sha256.toLowerCase().includes(q) ||
        String(a.blockNumber).includes(q)
      )
    : [];

  const matchedUsers = q
    ? users.filter(u =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      )
    : [];

  const totalResults = matchedCases.length + matchedEvidence.length + matchedAnchors.length + matchedUsers.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-3xl bg-[#0c1017] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden divide-y divide-slate-800 flex flex-col max-h-[85vh]">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 gap-3 bg-slate-900/60">
          <Search className="w-5 h-5 text-blue-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search across Cases, Evidence, SHA-256 digests, Transactions, and Users..."
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none font-mono"
            autoFocus
          />
          <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grouped Results Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {q === '' ? (
            <div className="py-12 text-center text-slate-400 text-xs font-mono space-y-2">
              <p>Type keywords to search across the cryptographic evidence repository.</p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  onClick={() => setQuery('CS-2026-042')}
                  className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-blue-400 text-[11px]"
                >
                  "CS-2026-042"
                </button>
                <button
                  onClick={() => setQuery('pcap')}
                  className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-blue-400 text-[11px]"
                >
                  "pcap"
                </button>
                <button
                  onClick={() => setQuery('0x4f82a176')}
                  className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-blue-400 text-[11px]"
                >
                  "0x4f82a176"
                </button>
                <button
                  onClick={() => setQuery('Marcus Vance')}
                  className="px-2 py-1 rounded bg-slate-800 text-slate-300 hover:text-blue-400 text-[11px]"
                >
                  "Marcus Vance"
                </button>
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-mono">
              No matching records found for "{query}".
            </div>
          ) : (
            <>
              {/* Group 1: Investigation Cases */}
              {matchedCases.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold text-blue-400 px-1">
                    <FolderKanban className="w-4 h-4" />
                    <span>Cases ({matchedCases.length})</span>
                  </div>
                  <div className="space-y-1">
                    {matchedCases.map(c => (
                      <div
                        key={c.id}
                        onClick={() => {
                          onNavigate(`/cases/${c.id}`);
                          onClose();
                        }}
                        className="p-3 rounded-lg bg-charcoal-900 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-blue-400 font-bold">{c.caseNumber}</span>
                            <span className="font-semibold text-slate-200">{c.title}</span>
                          </div>
                          <p className="text-slate-400 text-[11px] font-mono mt-0.5">{c.type}</p>
                        </div>
                        <Badge status={c.status} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Group 2: Digital Evidence */}
              {matchedEvidence.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold text-emerald-400 px-1">
                    <FileLock2 className="w-4 h-4" />
                    <span>Digital Evidence Artifacts ({matchedEvidence.length})</span>
                  </div>
                  <div className="space-y-1">
                    {matchedEvidence.map(e => (
                      <div
                        key={e.id}
                        onClick={() => {
                          onNavigate(`/evidence/${e.id}`);
                          onClose();
                        }}
                        className="p-3 rounded-lg bg-charcoal-900 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs font-mono"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-200">{e.filename}</span>
                            <span className="text-slate-400 text-[11px]">({e.caseNumber})</span>
                          </div>
                          <code className="text-[10px] text-emerald-400 block mt-0.5">
                            SHA-256: {e.sha256}
                          </code>
                        </div>
                        <Badge status={e.integrityStatus} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Group 3: Blockchain Transactions */}
              {matchedAnchors.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold text-amber-400 px-1">
                    <Boxes className="w-4 h-4" />
                    <span>Blockchain Anchors & Transactions ({matchedAnchors.length})</span>
                  </div>
                  <div className="space-y-1">
                    {matchedAnchors.map(a => (
                      <div
                        key={a.id}
                        onClick={() => {
                          if (onInspectTx) onInspectTx(a.transactionHash);
                          else onNavigate('/blockchain');
                          onClose();
                        }}
                        className="p-3 rounded-lg bg-charcoal-900 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs font-mono"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-blue-300 font-bold">{a.transactionHash.slice(0, 16)}...</span>
                            <span className="text-slate-400 text-[11px]">Block #{a.blockNumber}</span>
                          </div>
                          <span className="text-slate-400 text-[10px] block mt-0.5">
                            Evidence: {a.evidenceId} • Gas: {a.gasUsed}
                          </span>
                        </div>
                        <span className="text-emerald-400 text-[11px] font-semibold">MINED</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Group 4: Users / Investigators */}
              {matchedUsers.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold text-purple-400 px-1">
                    <User className="w-4 h-4" />
                    <span>Users & Investigators ({matchedUsers.length})</span>
                  </div>
                  <div className="space-y-1">
                    {matchedUsers.map(u => (
                      <div
                        key={u.id}
                        className="p-3 rounded-lg bg-charcoal-900 border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-200">{u.name}</p>
                          <span className="text-slate-400 text-[11px] font-mono">{u.email}</span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-purple-300 border border-purple-800/40">
                          {u.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-slate-900/60 text-[11px] font-mono text-slate-400 flex items-center justify-between">
          <span>Results: {totalResults} found</span>
          <span>Press ESC to close</span>
        </div>
      </div>
    </div>
  );
};
