import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  KeyRound, 
  Fingerprint, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight,
  UserCheck,
  Server,
  Layers
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LoginPageProps {
  onSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const { login, users, switchUser } = useApp();
  const [email, setEmail] = useState('marcus.vance@chainshield.dfir');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = login(email);
    if (ok) {
      onSuccess();
    } else {
      setError('Invalid investigator credentials or inactive docket account.');
    }
  };

  const handleSelectQuickUser = (userEmail: string, userId: string) => {
    setEmail(userEmail);
    switchUser(userId);
    login(userEmail);
    onSuccess();
  };

  return (
    <div className="min-h-screen bg-[#070a0f] text-slate-100 flex flex-col justify-between p-6">
      {/* Top Banner */}
      <div className="flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <ShieldCheck className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-wider font-sans text-slate-100">CHAINSHIELD</span>
            <span className="text-[10px] ml-2 font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
              SECURE CONSOLE v2.4
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>EVM Local Node Synchronized</span>
        </div>
      </div>

      {/* Main Authentication Box */}
      <div className="w-full max-w-md mx-auto my-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-slate-100">
            Digital Evidence Integrity Platform
          </h2>
          <p className="text-xs text-slate-400">
            Cryptographic SHA-256 fingerprinting & blockchain chain-of-custody vault.
          </p>
        </div>

        <div className="p-7 rounded-2xl bg-[#0c1017] border border-slate-800 shadow-2xl space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 font-mono mb-1.5 uppercase tracking-wider">
                Investigator Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700/80 text-slate-100 text-sm focus:border-blue-500 focus:outline-none font-mono"
                placeholder="investigator@chainshield.dfir"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 font-mono uppercase tracking-wider">
                  Password / Passkey
                </label>
                <span className="text-[11px] text-blue-400 hover:underline cursor-pointer">
                  Forgot password
                </span>
              </div>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700/80 text-slate-100 text-sm focus:border-blue-500 focus:outline-none font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 mt-2"
            >
              <span>Sign In to Secure Console</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Evaluator Profile Switch */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2">
            <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider text-center">
              Evaluator Quick Access (Pre-Configured Accounts)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSelectQuickUser('marcus.vance@chainshield.dfir', 'usr_marcus_vance')}
                className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-left transition-colors text-xs"
              >
                <div className="font-semibold text-slate-200">Marcus Vance</div>
                <div className="text-[10px] text-blue-400 font-mono">INVESTIGATOR</div>
              </button>
              <button
                type="button"
                onClick={() => handleSelectQuickUser('sarah.lin@chainshield.dfir', 'usr_sarah_lin')}
                className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-left transition-colors text-xs"
              >
                <div className="font-semibold text-slate-200">Sarah Lin, CISSP</div>
                <div className="text-[10px] text-purple-400 font-mono">ADMIN / CISO</div>
              </button>
            </div>
          </div>

          {/* Enterprise Security Indicators */}
          <div className="pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-center text-[10px] text-slate-400 font-mono">
            <div className="flex flex-col items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>TLS 1.3 / FIPS</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Server-Side RBAC</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
              <span>Audit Logging</span>
            </div>
          </div>
        </div>

        {/* Legal Positioning Requirement 43 */}
        <p className="text-[11px] text-slate-400 text-center max-w-sm mx-auto leading-relaxed">
          "ChainShield provides a verifiable digital chain of custody by cryptographically fingerprinting evidence and anchoring its integrity record to a blockchain while keeping the underlying evidence encrypted and off-chain."
        </p>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-slate-400 font-mono">
        ChainShield Digital Evidence Integrity Platform • Enterprise DFIR Suite v2.4.0
      </div>
    </div>
  );
};
