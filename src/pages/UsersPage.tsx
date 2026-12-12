import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  Lock, 
  UserCheck, 
  UserX, 
  Search, 
  X,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { User, UserRole } from '../types';

interface UsersPageProps {
  onNavigate: (route: string) => void;
}

export const UsersPage: React.FC<UsersPageProps> = ({ onNavigate }) => {
  const { users, currentUser, isAdmin, createUser, updateUserRole, toggleUserStatus } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [confirmDeactivateUser, setConfirmDeactivateUser] = useState<User | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('INVESTIGATOR');
  const [department, setDepartment] = useState('Digital Forensics & Incident Response');
  const [badgeNumber, setBadgeNumber] = useState('DFIR-035');

  if (!isAdmin) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-rose-400 font-mono text-sm">ACCESS RESTRICTED: Administrator privileges required.</p>
        <button
          onClick={() => onNavigate('/dashboard')}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    createUser({
      name,
      email,
      role,
      status: 'ACTIVE',
      department,
      badgeNumber,
    });

    setIsCreateOpen(false);
    setName('');
    setEmail('');
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
              ADMIN CONTROL
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">
              User Access & Role-Based Access Control (RBAC)
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Manage investigator accounts, cryptographic permissions, and platform administrative privileges.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/20"
        >
          <UserPlus className="w-4 h-4" />
          <span>Provision New User Account</span>
        </button>
      </div>

      {/* Search */}
      <div className="p-4 rounded-xl bg-[#0b0f17] border border-slate-800 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by investigator name, email, or role..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        <span className="text-xs font-mono text-slate-400">Total Accounts: {users.length}</span>
      </div>

      {/* Users Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0b0f17] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-[11px] uppercase">
              <tr>
                <th className="py-3 px-4">Investigator</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role Assignment</th>
                <th className="py-3 px-4">Department / Unit</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUsers.map(u => (
                <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-sans font-semibold text-slate-200">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded bg-blue-950 border border-blue-700/40 flex items-center justify-center font-bold text-xs text-blue-300">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p>{u.name}</p>
                        <span className="text-[10px] font-mono text-slate-500">{u.badgeNumber || 'DFIR-SEC'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{u.email}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={e => updateUserRole(u.id, e.target.value as UserRole)}
                      disabled={u.id === currentUser.id}
                      className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-blue-300 focus:outline-none disabled:opacity-60"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="INVESTIGATOR">INVESTIGATOR</option>
                      <option value="FORENSIC_ANALYST">FORENSIC_ANALYST</option>
                      <option value="LEGAL_REVIEWER">LEGAL_REVIEWER</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-sans text-xs">{u.department}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      u.status === 'ACTIVE'
                        ? 'bg-emerald-950 text-emerald-400 border-emerald-500/40'
                        : 'bg-rose-950 text-rose-400 border-rose-500/40'
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    {new Date(u.lastLogin).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {u.id !== currentUser.id ? (
                      <button
                        onClick={() => setConfirmDeactivateUser(u)}
                        className={`px-2.5 py-1 rounded text-xs transition-colors ${
                          u.status === 'ACTIVE'
                            ? 'text-rose-400 hover:bg-rose-950/40'
                            : 'text-emerald-400 hover:bg-emerald-950/40'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Deactivate' : 'Reactivate'}
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-mono italic">Current User</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE USER MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg bg-[#0c1017] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <h3 className="text-base font-bold text-slate-100">Provision New Investigator Account</h3>
              <button onClick={() => setIsCreateOpen(false)} className="p-1 rounded text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-300 mb-1 uppercase font-semibold">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Rachel Sterling, EnCE"
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:border-blue-500 focus:outline-none font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 uppercase font-semibold">Enterprise Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="rachel.sterling@chainshield.dfir"
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 mb-1 uppercase font-semibold">RBAC Role *</label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option value="INVESTIGATOR">INVESTIGATOR</option>
                    <option value="FORENSIC_ANALYST">FORENSIC_ANALYST</option>
                    <option value="LEGAL_REVIEWER">LEGAL_REVIEWER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 uppercase font-semibold">Badge / Credential ID</label>
                  <input
                    type="text"
                    value={badgeNumber}
                    onChange={e => setBadgeNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 uppercase font-semibold">Department / Forensic Unit</label>
                <input
                  type="text"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:border-blue-500 focus:outline-none font-sans"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3 font-sans">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-400 hover:text-slate-200 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/20"
                >
                  Create User Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DEACTIVATE DIALOG */}
      {confirmDeactivateUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c1017] border border-slate-700 rounded-xl p-6 space-y-4 text-xs font-mono">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-sm font-bold text-slate-100 font-sans">
                Confirm Account Status Change
              </h3>
            </div>
            <p className="text-slate-300 font-sans leading-relaxed">
              Are you sure you want to toggle access for investigator <strong className="text-white">{confirmDeactivateUser.name}</strong>? Deactivating will immediately revoke login access.
            </p>
            <div className="pt-2 flex items-center justify-end gap-3 font-sans">
              <button
                onClick={() => setConfirmDeactivateUser(null)}
                className="px-3 py-1.5 rounded text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  toggleUserStatus(confirmDeactivateUser.id);
                  setConfirmDeactivateUser(null);
                }}
                className="px-4 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-semibold"
              >
                Confirm Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
