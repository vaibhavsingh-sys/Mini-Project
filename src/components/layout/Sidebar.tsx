import React from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  FolderKanban, 
  FileLock2, 
  CheckCircle2, 
  History, 
  Boxes, 
  FileBarChart2, 
  Users, 
  HeartPulse, 
  Settings, 
  LogOut,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SidebarProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentRoute, onNavigate }) => {
  const { currentUser, isAdmin, logout, cases } = useApp();

  const totalIntegrityAlerts = cases.reduce((acc, c) => acc + (c.integrityAlertCount || 0), 0);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, route: '/dashboard' },
    { id: 'cases', label: 'Cases Docket', icon: FolderKanban, route: '/cases', badge: cases.length },
    { id: 'evidence', label: 'Digital Evidence', icon: FileLock2, route: '/evidence' },
    { 
      id: 'verification', 
      label: 'Integrity Verification', 
      icon: CheckCircle2, 
      route: '/verification',
      alertBadge: totalIntegrityAlerts > 0 ? totalIntegrityAlerts : undefined
    },
    { id: 'audit-log', label: 'Forensic Audit Log', icon: History, route: '/audit-log' },
    { id: 'blockchain', label: 'Blockchain Ledger', icon: Boxes, route: '/blockchain' },
    { id: 'reports', label: 'Integrity Reports', icon: FileBarChart2, route: '/reports' },
  ];

  const adminItems = [
    { id: 'users', label: 'User & RBAC Access', icon: Users, route: '/users' },
    { id: 'system-health', label: 'System Diagnostics', icon: HeartPulse, route: '/system-health' },
  ];

  return (
    <aside className="w-64 bg-[#090d14] border-r border-slate-800/80 flex flex-col h-screen shrink-0 select-none">
      {/* Platform Brand */}
      <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('/dashboard')}>
          <div className="w-9 h-9 rounded-lg bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.2)]">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-wider text-slate-100 font-sans">CHAINSHIELD</span>
            </div>
            <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">DFIR Evidence Vault</p>
          </div>
        </div>
      </div>

      {/* Testnet Badge Banner */}
      <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800/50 flex items-center justify-between text-[11px] font-mono">
        <div className="flex items-center gap-1.5 text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>EVM Local Testnet</span>
        </div>
        <span className="text-slate-400">Chain 31337</span>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-6">
        <div>
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
            Forensic Core
          </p>
          <div className="space-y-0.5">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentRoute === item.route || currentRoute.startsWith(item.route + '/');
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.route)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-blue-600/15 text-blue-300 border border-blue-500/30 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.alertBadge !== undefined && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
                      {item.alertBadge} ALERT
                    </span>
                  )}
                  {item.badge !== undefined && item.alertBadge === undefined && (
                    <span className="text-[10px] font-mono text-slate-400">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Administration Section */}
        {isAdmin && (
          <div>
            <div className="px-3 pb-2 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                Admin Control
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                ROOT
              </span>
            </div>
            <div className="space-y-0.5">
              {adminItems.map(item => {
                const Icon = item.icon;
                const isActive = currentRoute === item.route;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.route)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-300 border border-blue-500/30 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                      <span>{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* User Session & Settings Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/40 space-y-2">
        <button
          onClick={() => onNavigate('/settings')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
            currentRoute === '/settings' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Settings className="w-4 h-4" />
            <span>Platform Settings</span>
          </div>
          <ChevronRight className="w-3.5 h-3.5 opacity-40" />
        </button>

        {/* Current User Card */}
        <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-7 h-7 rounded-md bg-blue-950 border border-blue-700/50 flex items-center justify-center font-bold text-xs text-blue-300 shrink-0">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-slate-200 truncate">{currentUser.name.split(',')[0]}</p>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono text-slate-400">{currentUser.role}</span>
                {isAdmin && <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>}
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            title="Terminate session"
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
