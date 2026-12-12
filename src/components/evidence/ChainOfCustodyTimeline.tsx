import React from 'react';
import { 
  ShieldCheck, 
  AlertOctagon, 
  UploadCloud, 
  Key, 
  FileText, 
  Cpu, 
  Boxes, 
  Eye, 
  Download, 
  Clock,
  ArrowRight,
  Fingerprint
} from 'lucide-react';
import { AuditEvent, Evidence } from '../../types';
import { HashDisplay } from '../common/HashDisplay';

interface ChainOfCustodyTimelineProps {
  evidence: Evidence;
  auditEvents: AuditEvent[];
  onInspectTx?: (txHash: string) => void;
}

export const ChainOfCustodyTimeline: React.FC<ChainOfCustodyTimelineProps> = ({
  evidence,
  auditEvents,
  onInspectTx,
}) => {
  // Filter events related to this evidence or case
  const relatedEvents = auditEvents.filter(
    e => e.resourceId === evidence.id || 
         e.resourceName === evidence.filename || 
         (e.caseId === evidence.caseId && (e.action === 'CASE_CREATED' || e.action === 'REPORT_GENERATED'))
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Also include synthetic collection step from metadata if not in audit log
  const collectionDate = evidence.metadata?.collectedAt || evidence.createdAt;

  const getEventIcon = (action: AuditEvent['action'], severity: AuditEvent['severity']) => {
    if (action === 'INTEGRITY_MISMATCH' || severity === 'CRITICAL') {
      return <AlertOctagon className="w-4 h-4 text-rose-400" />;
    }
    switch (action) {
      case 'EVIDENCE_UPLOADED':
        return <UploadCloud className="w-4 h-4 text-blue-400" />;
      case 'HASH_GENERATED':
        return <Fingerprint className="w-4 h-4 text-cyan-400" />;
      case 'EVIDENCE_ENCRYPTED':
        return <Key className="w-4 h-4 text-indigo-400" />;
      case 'BLOCKCHAIN_ANCHORED':
        return <Boxes className="w-4 h-4 text-amber-400" />;
      case 'EVIDENCE_VERIFIED':
        return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
      case 'REPORT_GENERATED':
        return <FileText className="w-4 h-4 text-purple-400" />;
      case 'EVIDENCE_VIEWED':
        return <Eye className="w-4 h-4 text-slate-400" />;
      case 'EVIDENCE_DOWNLOADED':
        return <Download className="w-4 h-4 text-slate-400" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  const getBadgeStyle = (action: AuditEvent['action'], severity: AuditEvent['severity']) => {
    if (action === 'INTEGRITY_MISMATCH' || severity === 'CRITICAL') {
      return 'bg-rose-950/70 text-rose-300 border-rose-500/40 animate-pulse';
    }
    if (action === 'EVIDENCE_VERIFIED') {
      return 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40';
    }
    if (action === 'BLOCKCHAIN_ANCHORED') {
      return 'bg-amber-950/60 text-amber-300 border-amber-500/30';
    }
    return 'bg-slate-900 text-slate-300 border-slate-700/60';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div>
          <h4 className="text-sm font-semibold text-slate-200">Cryptographic Chain of Custody (CoC)</h4>
          <p className="text-xs text-slate-400">
            Immutable timeline tracking evidence origin, transformations, and blockchain anchors.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-slate-400">Total Milestones: {relatedEvents.length + 1}</span>
        </div>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
        {/* Dynamic Audit Events */}
        {relatedEvents.map((evt) => {
          const isCritical = evt.action === 'INTEGRITY_MISMATCH';
          return (
            <div key={evt.id} className="relative group">
              {/* Timeline Node Point */}
              <div className={`absolute -left-[30px] top-1.5 w-6 h-6 rounded-full border flex items-center justify-center bg-[#090d14] ${
                isCritical 
                  ? 'border-rose-500 text-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.4)]' 
                  : 'border-slate-700 text-slate-400 group-hover:border-blue-500 transition-colors'
              }`}>
                {getEventIcon(evt.action, evt.severity)}
              </div>

              {/* Event Card */}
              <div className={`p-4 rounded-lg border text-xs transition-colors ${
                isCritical
                  ? 'bg-rose-950/20 border-rose-500/40'
                  : 'bg-charcoal-900/80 border-slate-800 hover:border-slate-700'
              }`}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono border uppercase tracking-wider ${getBadgeStyle(evt.action, evt.severity)}`}>
                      {evt.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-semibold text-slate-200">{evt.resourceName}</span>
                  </div>
                  <span className="text-slate-400 font-mono text-[11px]">
                    {new Date(evt.timestamp).toLocaleString()}
                  </span>
                </div>

                <p className="text-slate-300 text-xs mb-2 leading-relaxed">{evt.details}</p>

                {/* Technical Identifiers (Tx, Hash, Storage Ref) */}
                {evt.technicalIdentifier && (
                  <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-mono">Fingerprint / Anchor:</span>
                    <HashDisplay
                      hash={evt.technicalIdentifier}
                      truncate={true}
                      length={14}
                      isTx={evt.technicalIdentifier.startsWith('0x')}
                      onExplorerClick={
                        evt.technicalIdentifier.startsWith('0x') && onInspectTx
                          ? () => onInspectTx(evt.technicalIdentifier!)
                          : undefined
                      }
                    />
                  </div>
                )}

                {/* Actor & Host Attribution */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 font-mono">
                  <span>Actor: <strong className="text-slate-300">{evt.userName}</strong> ({evt.userRole})</span>
                  <span>Host: {evt.ipAddress}</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Initial Intake & Collection Base Node */}
        <div className="relative group">
          <div className="absolute -left-[30px] top-1.5 w-6 h-6 rounded-full border border-blue-500/50 bg-[#090d14] text-blue-400 flex items-center justify-center">
            <Cpu className="w-3.5 h-3.5" />
          </div>
          <div className="p-3.5 rounded-lg border border-slate-800 bg-charcoal-900/60 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-950/60 text-blue-300 border border-blue-800/50 uppercase">
                ORIGINAL COLLECTION & ACQUISITION
              </span>
              <span className="text-slate-400 font-mono text-[11px]">
                {new Date(collectionDate).toLocaleString()}
              </span>
            </div>
            <p className="text-slate-300 text-xs mt-1">
              Physical or logical acquisition executed by <strong className="text-slate-200">{evidence.metadata?.collectedBy || evidence.uploaderName}</strong>. Method: {evidence.metadata?.collectionMethod || 'Forensic Image Extraction'}.
            </p>
            {evidence.metadata?.location && (
              <p className="text-slate-400 text-[11px] mt-1 font-mono">
                Source Location: {evidence.metadata.location}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
