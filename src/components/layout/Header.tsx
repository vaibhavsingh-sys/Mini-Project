import React, { useState } from 'react';
import { 
  Search, 
  Bell, 
  ShieldAlert, 
  Check, 
  ChevronDown, 
  UserCheck, 
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface HeaderProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  onOpenCommandPalette: () => void;
  onOpenGlobalSearch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  onOpenCommandPalette,
  onOpenGlobalSearch,
}) => {
  const { 
    currentUser, 
    users, 
    switchUser, 
    notifications, 
    dismissNotification, 
    markAllNotificationsRead 
  } = useApp();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Breadcrumbs generator
  const getBreadcrumbs = () => {
    const parts = currentRoute.split('/').filter(Boolean);
    if (parts.length === 0) return ['Console', 'Dashboard'];
    
    const formatted = parts.map(p => {
      if (p.startsWith('case_') || p.startsWith('evd_')) return p.toUpperCase();
      return p.charAt(0).toUpperCase() + p.slice(1).replace('-', ' ');
    });

    return ['ChainShield', ...formatted];
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-14 border-b border-slate-800/80 bg-[#0c1017]/95 backdrop-blur px-6 flex items-center justify-between z-20 shrink-0">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-mono">
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <span className="text-slate-600">/</span>}
            <span className={idx === breadcrumbs.length - 1 ? 'text-slate-100 font-semibold' : 'text-slate-400'}>
              {crumb}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Global Actions */}
      <div className="flex items-center gap-3">
        {/* Command Palette / Global Search Trigger */}
        <button
          onClick={onOpenGlobalSearch || onOpenCommandPalette}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors text-xs font-mono"
        >
          <Search className="w-3.5 h-3.5 text-blue-400" />
          <span className="hidden sm:inline">Search cases, evidence, hashes...</span>
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-400 font-sans">
            ⌘K
          </kbd>
        </button>

        {/* Quick Role Switcher for Evaluators */}
        <div className="relative">
          <button
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-blue-950/40 border border-blue-800/40 text-blue-300 hover:bg-blue-900/30 text-xs transition-colors"
            title="Switch actor role for evaluation testing"
          >
            <UserCheck className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-medium hidden md:inline">{currentUser.name.split(',')[0]}</span>
            <span className="px-1.5 py-0.2 rounded bg-blue-900/80 text-[10px] font-mono text-blue-200">
              {currentUser.role}
            </span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </button>

          {isRoleDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[#0d121c] border border-slate-700 rounded-lg shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-1.5 border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Simulate Identity (RBAC)
              </div>
              {users.map(u => (
                <button
                  key={u.id}
                  onClick={() => {
                    switchUser(u.id);
                    setIsRoleDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs hover:bg-slate-800/70 transition-colors ${
                    currentUser.id === u.id ? 'bg-blue-950/50 text-blue-300' : 'text-slate-300'
                  }`}
                >
                  <div>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-[10px] text-slate-400">{u.department.split('&')[0]}</p>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                    {u.role}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0d121c] border border-slate-700 rounded-lg shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-1.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">System Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] text-blue-400 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                {notifications.length === 0 ? (
                  <p className="p-4 text-xs text-center text-slate-400">No active notifications</p>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => {
                        if (n.link) onNavigate(n.link);
                        dismissNotification(n.id);
                        setIsNotifOpen(false);
                      }}
                      className={`p-3 text-xs cursor-pointer hover:bg-slate-800/50 transition-colors ${
                        n.type === 'CRITICAL_ALERT' ? 'bg-rose-950/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`font-semibold ${n.type === 'CRITICAL_ALERT' ? 'text-rose-400' : 'text-slate-200'}`}>
                          {n.title}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1 line-clamp-2">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
