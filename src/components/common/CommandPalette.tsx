import React, { useState, useEffect } from 'react';
import { 
  Search, 
  FolderPlus, 
  UploadCloud, 
  CheckCircle, 
  FileText, 
  Activity, 
  Link2, 
  Users, 
  HeartPulse, 
  ShieldAlert, 
  X,
  FileCode,
  FolderOpen
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
  onAction: (action: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onAction,
}) => {
  const { cases, evidence, users, switchUser, currentUser, isAdmin } = useApp();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onAction('OPEN_PALETTE');
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onAction]);

  if (!isOpen) return null;

  const filteredCases = cases.filter(c =>
    c.caseNumber.toLowerCase().includes(query.toLowerCase()) ||
    c.title.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 4);

  const filteredEvidence = evidence.filter(e =>
    e.filename.toLowerCase().includes(query.toLowerCase()) ||
    e.sha256.toLowerCase().includes(query.toLowerCase()) ||
    e.caseNumber.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 4);

  const staticActions = [
    { id: 'create-case', label: 'Create New Case Docket', icon: FolderPlus, route: '/cases?create=true' },
    { id: 'upload-evidence', label: 'Upload Digital Evidence (4-Step Pipeline)', icon: UploadCloud, route: '/evidence/upload' },
    { id: 'verify-evidence', label: 'Verify Evidence Fingerprints', icon: CheckCircle, route: '/verification' },
    { id: 'generate-report', label: 'Generate Chain-of-Custody Report', icon: FileText, route: '/reports' },
    { id: 'open-blockchain', label: 'Inspect Smart Contract Anchors', icon: Link2, route: '/blockchain' },
    { id: 'open-audit', label: 'Open Forensic Audit Log', icon: Activity, route: '/audit-log' },
    ...(isAdmin ? [
      { id: 'users', label: 'Manage Users & RBAC Permissions', icon: Users, route: '/users' },
      { id: 'system-health', label: 'System Health & Engine Diagnostics', icon: HeartPulse, route: '/system-health' },
    ] : []),
  ];

  const handleSelectRoute = (route: string) => {
    onNavigate(route);
    onClose();
    setQuery('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-[#0c1017] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden divide-y divide-slate-800">
        {/* Search Input */}
        <div className="flex items-center px-4 py-3.5 gap-3 bg-slate-900/50">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type a command or search cases, evidence SHA-256, transactions..."
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none font-mono"
            autoFocus
          />
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-200 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-4">
          {/* Quick Actions */}
          {query.trim() === '' && (
            <div>
              <p className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Quick Actions
              </p>
              <div className="space-y-0.5">
                {staticActions.map(act => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.id}
                      onClick={() => handleSelectRoute(act.route)}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm text-slate-200 hover:bg-slate-800/80 hover:text-blue-400 transition-colors group"
                    >
                      <Icon className="w-4 h-4 text-slate-400 group-hover:text-blue-400" />
                      <span>{act.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Switch Identity / Role for evaluators */}
          {query.trim() === '' && (
            <div>
              <p className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Quick Role Switching (Evaluator Demo)
              </p>
              <div className="grid grid-cols-2 gap-1 px-1">
                {users.map(u => (
                  <button
                    key={u.id}
                    onClick={() => {
                      switchUser(u.id);
                      onClose();
                    }}
                    className={`flex items-center justify-between p-2 rounded-md text-xs border text-left ${
                      currentUser.id === u.id
                        ? 'border-blue-500/50 bg-blue-950/40 text-blue-200'
                        : 'border-slate-800 bg-slate-900/40 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="font-medium truncate">{u.name.split(',')[0]}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                      {u.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cases */}
          {filteredCases.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
                Matching Cases ({filteredCases.length})
              </p>
              <div className="space-y-0.5">
                {filteredCases.map(c => (
                  <button
                    key={c.id}
                    onClick={() => handleSelectRoute(`/cases/${c.id}`)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs text-slate-200 hover:bg-slate-800/80 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-blue-400 font-semibold">{c.caseNumber}</span>
                      <span className="truncate max-w-sm text-slate-300">{c.title}</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{c.severity}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Evidence */}
          {filteredEvidence.length > 0 && (
            <div>
              <p className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                Matching Evidence ({filteredEvidence.length})
              </p>
              <div className="space-y-0.5">
                {filteredEvidence.map(e => (
                  <button
                    key={e.id}
                    onClick={() => handleSelectRoute(`/evidence/${e.id}`)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs text-slate-200 hover:bg-slate-800/80 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="truncate font-mono text-emerald-300">{e.filename}</span>
                      <span className="text-slate-500 text-[10px]">({e.caseNumber})</span>
                    </div>
                    <code className="text-[10px] font-mono text-slate-400">
                      {e.sha256.substring(0, 10)}...
                    </code>
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() !== '' && filteredCases.length === 0 && filteredEvidence.length === 0 && (
            <div className="py-8 text-center text-slate-400 text-sm">
              No matching cases or evidence found for "{query}".
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/70 text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1 py-0.5 bg-slate-800 rounded border border-slate-700">ESC</kbd> to close</span>
            <span><kbd className="px-1 py-0.5 bg-slate-800 rounded border border-slate-700">↵</kbd> to select</span>
          </div>
          <span className="text-slate-400">ChainShield DFIR v2.4</span>
        </div>
      </div>
    </div>
  );
};
