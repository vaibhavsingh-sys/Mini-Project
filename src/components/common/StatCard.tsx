import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'alert' | 'warning' | 'info';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  variant = 'default',
  onClick,
}) => {
  const variantStyles = {
    default: {
      border: 'border-slate-800 hover:border-slate-700',
      iconBg: 'bg-slate-800/80 text-slate-300',
      valueColor: 'text-slate-100',
      badge: 'text-slate-400',
    },
    success: {
      border: 'border-emerald-500/20 hover:border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.05)]',
      iconBg: 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30',
      valueColor: 'text-emerald-300',
      badge: 'text-emerald-400',
    },
    alert: {
      border: 'border-rose-500/30 hover:border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.1)]',
      iconBg: 'bg-rose-950/60 text-rose-400 border border-rose-500/40 animate-pulse',
      valueColor: 'text-rose-300',
      badge: 'text-rose-400',
    },
    warning: {
      border: 'border-amber-500/20 hover:border-amber-500/40',
      iconBg: 'bg-amber-950/60 text-amber-400 border border-amber-500/30',
      valueColor: 'text-amber-300',
      badge: 'text-amber-400',
    },
    info: {
      border: 'border-blue-500/20 hover:border-blue-500/40',
      iconBg: 'bg-blue-950/60 text-blue-400 border border-blue-500/30',
      valueColor: 'text-blue-300',
      badge: 'text-blue-400',
    },
  }[variant];

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-lg bg-charcoal-900/90 border transition-all duration-200 ${variantStyles.border} ${
        onClick ? 'cursor-pointer hover:bg-charcoal-850' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wider font-medium text-slate-400">{title}</p>
          <p className={`text-2xl font-bold font-mono tracking-tight ${variantStyles.valueColor}`}>
            {value}
          </p>
        </div>
        <div className={`p-2.5 rounded-md ${variantStyles.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {subtext && (
        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center gap-1.5 text-xs text-slate-400">
          <span>{subtext}</span>
        </div>
      )}
    </div>
  );
};
