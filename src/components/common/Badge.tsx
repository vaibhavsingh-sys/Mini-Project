import React from 'react';
import { ShieldCheck, AlertTriangle, Clock, RefreshCw, Archive, CheckCircle2, AlertOctagon } from 'lucide-react';

interface BadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ status, size = 'md', showIcon = true }) => {
  const s = status.toUpperCase();

  let styles = 'bg-slate-800 text-slate-300 border-slate-700';
  let Icon = null;

  if (s === 'VERIFIED' || s === 'MATCH' || s === 'SUCCESS' || s === 'HEALTHY' || s === 'RESOLVED') {
    styles = 'bg-emerald-950/70 text-emerald-400 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.15)]';
    Icon = ShieldCheck;
  } else if (s === 'MISMATCH' || s === 'CRITICAL' || s === 'ALERT' || s === 'INTEGRITY ALERT' || s === 'CORRUPTED' || s === 'FAILED' || s === 'OFFLINE') {
    styles = 'bg-rose-950/80 text-rose-300 border-rose-500/50 shadow-[0_0_12px_rgba(244,63,94,0.25)] animate-pulse';
    Icon = AlertOctagon;
  } else if (s === 'PENDING' || s === 'WARNING' || s === 'HIGH' || s === 'UNDER REVIEW' || s === 'DEGRADED') {
    styles = 'bg-amber-950/60 text-amber-400 border-amber-500/40';
    Icon = AlertTriangle;
  } else if (s === 'ANCHORING' || s === 'PROCESSING' || s === 'MEDIUM') {
    styles = 'bg-blue-950/60 text-blue-400 border-blue-500/40';
    Icon = RefreshCw;
  } else if (s === 'ACTIVE') {
    styles = 'bg-sky-950/60 text-sky-400 border-sky-500/40';
    Icon = CheckCircle2;
  } else if (s === 'ARCHIVED') {
    styles = 'bg-slate-900 text-slate-400 border-slate-700/60';
    Icon = Archive;
  } else if (s === 'DRAFT' || s === 'LOW') {
    styles = 'bg-slate-900 text-slate-300 border-slate-700/60';
    Icon = Clock;
  }

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2 font-medium',
  }[size];

  return (
    <span className={`inline-flex items-center font-mono tracking-wide rounded border ${styles} ${sizeClasses}`}>
      {showIcon && Icon && <Icon className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />}
      <span>{status}</span>
    </span>
  );
};
