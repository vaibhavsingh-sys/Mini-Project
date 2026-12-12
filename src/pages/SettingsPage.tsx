import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Lock, 
  Bell, 
  Boxes, 
  HardDrive, 
  RotateCcw, 
  ShieldCheck, 
  Check, 
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SettingsPageProps {
  onNavigate: (route: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { currentUser, isAdmin, resetPlatformState } = useApp();
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Read-only state for blockchain
  const [rpcUrl] = useState('http://127.0.0.1:8545 [Local EVM Hardhat]');
  const [contractAddr] = useState('0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7');
  const [chainId] = useState('31337 (Hardhat / Anvil)');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Platform Settings & Security Configuration</h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Configure investigator profile, encryption standards, notification thresholds, and blockchain nodes.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Configuration preferences updated successfully.</span>
        </div>
      )}

      <div className="space-y-6">
        {/* 1. Investigator Profile */}
        <div className="p-6 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <User className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-slate-200">Investigator Profile & Identity</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <span className="text-slate-400 block mb-1">Name:</span>
              <input
                type="text"
                disabled
                value={currentUser.name}
                className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-800 text-slate-300 opacity-80"
              />
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Email:</span>
              <input
                type="text"
                disabled
                value={currentUser.email}
                className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-800 text-slate-300 opacity-80"
              />
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Role Permission:</span>
              <input
                type="text"
                disabled
                value={currentUser.role}
                className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-800 text-blue-400 font-bold opacity-80"
              />
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Department / Unit:</span>
              <input
                type="text"
                disabled
                value={currentUser.department}
                className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-800 text-slate-300 opacity-80"
              />
            </div>
          </div>
        </div>

        {/* 2. Cryptographic Blockchain Configuration (Requirement 23: Read-only if non-admin) */}
        <div className="p-6 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <Boxes className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-slate-200">Blockchain Network & Smart Contract</h3>
            </div>
            {!isAdmin && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400">
                READ-ONLY (Admin Only)
              </span>
            )}
          </div>

          <div className="space-y-4 text-xs font-mono">
            <div>
              <label className="block text-slate-400 mb-1">RPC Node Endpoint:</label>
              <input
                type="text"
                readOnly={!isAdmin}
                value={rpcUrl}
                className={`w-full px-3 py-2 rounded border text-slate-200 ${
                  isAdmin ? 'bg-slate-900 border-slate-700' : 'bg-slate-950 border-slate-800 opacity-80'
                }`}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 mb-1">Chain ID:</label>
                <input
                  type="text"
                  readOnly
                  value={chainId}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-slate-200 opacity-80"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Smart Contract Address:</label>
                <input
                  type="text"
                  readOnly
                  value={contractAddr}
                  className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-blue-300 opacity-80"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Off-Chain Storage Architecture */}
        <div className="p-6 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <HardDrive className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-200">Off-Chain Encrypted Storage Subsystem</h3>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="p-3 rounded bg-charcoal-900 border border-slate-800 space-y-1">
              <span className="text-slate-400">Vault Architecture:</span>
              <p className="text-slate-200">
                Encrypted with AES-256-GCM prior to storage. Original raw evidence files remain strictly off-chain to comply with evidentiary rules and blockchain privacy.
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-400">Default Cipher:</span>
              <strong className="text-emerald-400">AES-256-GCM / 96-bit IV</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Hash Fingerprint Standard:</span>
              <strong className="text-cyan-400">SHA-256 (FIPS 140-2 Compliant)</strong>
            </div>
          </div>
        </div>

        {/* 4. Evaluator Reset Controls */}
        <div className="p-6 rounded-xl bg-charcoal-900/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-slate-200">Demo State Management</h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Reset all cases, uploaded evidence, and simulated blockchain records back to initial seeded demo data.
            </p>
          </div>
          <button
            onClick={resetPlatformState}
            className="px-4 py-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-2 transition-colors shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo State to Pristine</span>
          </button>
        </div>
      </div>
    </div>
  );
};
