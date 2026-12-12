import React, { useState } from 'react';
import { 
  FolderPlus, 
  Search, 
  Filter, 
  FolderKanban, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Archive,
  ArrowRight,
  X,
  Plus
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Case, CaseSeverity, CaseStatus, CaseType } from '../types';
import { Badge } from '../components/common/Badge';

interface CasesPageProps {
  onNavigate: (route: string) => void;
  openCreateModal?: boolean;
}

export const CasesPage: React.FC<CasesPageProps> = ({ onNavigate, openCreateModal = false }) => {
  const { cases, users, currentUser, createCase } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [isCreateOpen, setIsCreateOpen] = useState(openCreateModal);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [caseType, setCaseType] = useState<CaseType>('Phishing Investigation');
  const [severity, setSeverity] = useState<CaseSeverity>('High');
  const [assignedInvestigatorId, setAssignedInvestigatorId] = useState(currentUser.id);
  const [incidentStartDate, setIncidentStartDate] = useState(new Date().toISOString().slice(0, 16));
  const [tagsInput, setTagsInput] = useState('DFIR, EvidenceVault, IncidentTriage');

  const filteredCases = cases.filter(c => {
    const matchSearch =
      c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const matchSeverity = severityFilter === 'ALL' || c.severity === severityFilter;

    return matchSearch && matchStatus && matchSeverity;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newCase = await createCase({
      title,
      description,
      type: caseType,
      severity,
      assignedInvestigatorId,
      incidentStartDate: new Date(incidentStartDate).toISOString(),
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
    });

    setIsCreateOpen(false);
    setTitle('');
    setDescription('');
    onNavigate(`/cases/${newCase.id}`);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Investigation Dockets</h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Primary organizational entity managing digital evidence items and chain of custody.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Investigation Docket</span>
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
              placeholder="Filter by Case ID, title, or keywords..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Integrity Alert">Integrity Alert</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
              <option value="Archived">Archived</option>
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
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cases Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0b0f17] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-900/40 text-slate-400 font-mono text-[11px] uppercase">
              <tr>
                <th className="py-3 px-4">Case ID</th>
                <th className="py-3 px-4">Title & Classification</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Evidence Count</th>
                <th className="py-3 px-4">Lead Investigator</th>
                <th className="py-3 px-4">Last Modified</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-sans">
                    No investigation cases found matching the criteria.
                  </td>
                </tr>
              ) : (
                filteredCases.map(c => (
                  <tr
                    key={c.id}
                    onClick={() => onNavigate(`/cases/${c.id}`)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-blue-400">{c.caseNumber}</td>
                    <td className="py-3 px-4 font-sans">
                      <p className="font-semibold text-slate-200 truncate max-w-sm">{c.title}</p>
                      <span className="text-[10px] text-slate-400 font-mono">{c.type}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        c.severity === 'Critical' ? 'bg-rose-950/70 text-rose-300 border-rose-800' :
                        c.severity === 'High' ? 'bg-amber-950/70 text-amber-300 border-amber-800' :
                        'bg-slate-900 text-slate-300 border-slate-700'
                      }`}>
                        {c.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge status={c.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-200">
                      {c.evidenceCount}
                      {c.integrityAlertCount > 0 && (
                        <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-400 text-[10px] border border-rose-500/40 animate-pulse">
                          {c.integrityAlertCount} ALERT
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-300">{c.assignedInvestigatorName}</td>
                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {new Date(c.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-blue-400 hover:text-blue-300 text-xs inline-flex items-center gap-1">
                        Open Docket →
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE CASE MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-2xl bg-[#0c1017] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                  NEW DOCKET
                </span>
                <h3 className="text-base font-bold text-slate-100">Open Digital Forensics Investigation</h3>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="p-1 rounded text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                  Case Docket Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Finance Workstation Malware Outbreak & C2 Triage"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                    Incident Classification *
                  </label>
                  <select
                    value={caseType}
                    onChange={e => setCaseType(e.target.value as CaseType)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Phishing Investigation">Phishing Investigation</option>
                    <option value="Ransomware Incident">Ransomware Incident</option>
                    <option value="Insider Threat">Insider Threat</option>
                    <option value="Credential Compromise">Credential Compromise</option>
                    <option value="Data Exfiltration">Data Exfiltration</option>
                    <option value="Malware Analysis">Malware Analysis</option>
                    <option value="Unauthorized Access">Unauthorized Access</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                    Severity Level *
                  </label>
                  <select
                    value={severity}
                    onChange={e => setSeverity(e.target.value as CaseSeverity)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                  Incident Description & Scope
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Summarize the incident vectors, affected assets, and initial indicators of compromise..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                    Assigned Lead Investigator
                  </label>
                  <select
                    value={assignedInvestigatorId}
                    onChange={e => setAssignedInvestigatorId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                    Incident Start Timestamp
                  </label>
                  <input
                    type="datetime-local"
                    value={incidentStartDate}
                    onChange={e => setIncidentStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 font-mono mb-1 uppercase tracking-wider">
                  Docket Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/20"
                >
                  Open Docket & Log Audit Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
