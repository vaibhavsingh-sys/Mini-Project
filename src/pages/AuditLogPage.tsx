import React, { useState } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  Download, 
  ShieldAlert, 
  CheckCircle2, 
  AlertOctagon, 
  Clock, 
  FileText,
  User,
  HardDrive
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AuditEvent, AuditAction, AuditSeverity } from '../types';
import { Badge } from '../components/common/Badge';
import { HashDisplay } from '../components/common/HashDisplay';

interface AuditLogPageProps {
  onNavigate: (route: string) => void;
  onInspectTx?: (txHash: string) => void;
}

export const AuditLogPage: React.FC<AuditLogPageProps> = ({ onNavigate, onInspectTx }) => {
  const { auditLogs } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [resultFilter, setResultFilter] = useState<string>('ALL');

  const filteredLogs = auditLogs.filter(evt => {
    const matchSearch =
      evt.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.resourceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (evt.caseId && evt.caseId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (evt.technicalIdentifier && evt.technicalIdentifier.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchAction = actionFilter === 'ALL' || evt.action === actionFilter;
    const matchSeverity = severityFilter === 'ALL' || evt.severity === severityFilter;
    const matchResult = resultFilter === 'ALL' || evt.result === resultFilter;

    return matchSearch && matchAction && matchSeverity && matchResult;
  });

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `chainshield_audit_logs_${Date.now()}.json`);
    dlAnchorElem.click();
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Forensic Audit Log & Immutable Audit Trail
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Complete cryptographic audit trail recording all user, cryptographic, and blockchain operations.
          </p>
        </div>

        <button
          onClick={handleExportJSON}
          className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-2 shrink-0"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Export Audit Log (JSON)</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#0b0f17] border border-slate-800">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filter by action, user, SHA-256 hash, transaction..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            <span>Action:</span>
            <select
              value={actionFilter}
              onChange={e => setActionFilter(e.target.value)}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none"
            >
              <option value="ALL">All Actions</option>
              <option value="EVIDENCE_VERIFIED">EVIDENCE_VERIFIED</option>
              <option value="INTEGRITY_MISMATCH">INTEGRITY_MISMATCH</option>
              <option value="BLOCKCHAIN_ANCHORED">BLOCKCHAIN_ANCHORED</option>
              <option value="HASH_GENERATED">HASH_GENERATED</option>
              <option value="EVIDENCE_ENCRYPTED">EVIDENCE_ENCRYPTED</option>
              <option value="EVIDENCE_UPLOADED">EVIDENCE_UPLOADED</option>
              <option value="CASE_CREATED">CASE_CREATED</option>
              <option value="LOGIN">LOGIN</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <span>Severity:</span>
            <select
              value={severityFilter}
              onChange={e => setSeverityFilter(e.target.value)}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <span>Result:</span>
            <select
              value={resultFilter}
              onChange={e => setResultFilter(e.target.value)}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none"
            >
              <option value="ALL">All Results</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="ALERT">ALERT</option>
              <option value="FAILURE">FAILURE</option>
            </select>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0b0f17] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-[11px] uppercase">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Actor & Role</th>
                <th className="py-3 px-4">Resource Target</th>
                <th className="py-3 px-4">Host / Session</th>
                <th className="py-3 px-4">Result</th>
                <th className="py-3 px-4">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-sans">
                    No audit records found matching specified filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(evt => {
                  const isCritical = evt.action === 'INTEGRITY_MISMATCH' || evt.severity === 'CRITICAL';
                  return (
                    <tr
                      key={evt.id}
                      className={`transition-colors ${
                        isCritical ? 'bg-rose-950/20 hover:bg-rose-950/30' : 'hover:bg-slate-800/30'
                      }`}
                    >
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                        {new Date(evt.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          isCritical
                            ? 'bg-rose-950 text-rose-300 border-rose-500/50 animate-pulse'
                            : evt.action === 'EVIDENCE_VERIFIED'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-900 text-blue-300 border-blue-900/50'
                        }`}>
                          {evt.action}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-sans text-slate-200">{evt.userName.split(',')[0]}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{evt.userRole}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-300 truncate max-w-xs">{evt.resourceName}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{evt.resourceType}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">
                        <div>{evt.ipAddress}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-bold ${
                          evt.result === 'ALERT' ? 'text-rose-400' :
                          evt.result === 'SUCCESS' ? 'text-emerald-400' : 'text-slate-400'
                        }`}>
                          {evt.result}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-slate-300 max-w-md truncate font-sans text-xs">
                          {evt.details}
                        </p>
                        {evt.technicalIdentifier && (
                          <div className="mt-1">
                            <HashDisplay
                              hash={evt.technicalIdentifier}
                              truncate={true}
                              length={10}
                              isTx={evt.technicalIdentifier.startsWith('0x')}
                              onExplorerClick={
                                evt.technicalIdentifier.startsWith('0x') && onInspectTx
                                  ? () => onInspectTx(evt.technicalIdentifier!)
                                  : undefined
                              }
                            />
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
