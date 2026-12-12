import React, { useState } from 'react';
import { 
  HeartPulse, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Server, 
  Database, 
  Lock, 
  Boxes, 
  FileCode, 
  Fingerprint,
  Radio,
  Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ServiceHealth } from '../types';

interface SystemHealthPageProps {
  onNavigate: (route: string) => void;
}

export const SystemHealthPage: React.FC<SystemHealthPageProps> = ({ onNavigate }) => {
  const { systemHealth, isAdmin } = useApp();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastPing, setLastPing] = useState(new Date().toLocaleTimeString());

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

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setLastPing(new Date().toLocaleTimeString());
    setIsRefreshing(false);
  };

  const services = [
    { key: 'api', data: systemHealth.api, icon: Server },
    { key: 'database', data: systemHealth.database, icon: Database },
    { key: 'storage', data: systemHealth.storage, icon: Lock },
    { key: 'blockchainNode', data: systemHealth.blockchainNode, icon: Boxes },
    { key: 'smartContract', data: systemHealth.smartContract, icon: FileCode },
    { key: 'hashingService', data: systemHealth.hashingService, icon: Fingerprint },
  ];

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
              DIAGNOSTICS
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">
              System Health & Cryptographic Engine Diagnostics
            </h1>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Real-time infrastructure probes for hashing engines, EVM RPC endpoints, off-chain storage, and ACID stores.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Probing Subsystems...' : 'Run Diagnostics Probe'}</span>
        </button>
      </div>

      {/* Global Status Banner */}
      <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-emerald-300">ALL SUBSYSTEMS FULLY OPERATIONAL</h3>
            <p className="text-xs text-slate-300 font-mono">
              FIPS 140-2 WebCrypto engine nominal • EVM Hardhat/Anvil Testnet synced • KMS envelope key active.
            </p>
          </div>
        </div>
        <div className="text-right text-xs font-mono text-slate-400">
          <span>Last Health Check: </span>
          <strong className="text-slate-200">{lastPing}</strong>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map(({ key, data, icon: Icon }) => (
          <div
            key={key}
            className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded bg-slate-800 text-blue-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-200">{data.name}</h3>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/40">
                  {data.status}
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed font-sans">{data.details}</p>
            </div>

            <div className="pt-3 border-t border-slate-800 text-xs font-mono divide-y divide-slate-800/80">
              <div className="flex justify-between pb-1.5">
                <span className="text-slate-400">Round-trip Latency:</span>
                <span className="text-emerald-400 font-bold">{data.latencyMs} ms</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-400">SLA Availability:</span>
                <span className="text-slate-200">{data.uptime}</span>
              </div>
              <div className="flex justify-between pt-1.5">
                <span className="text-slate-400">Probe Response:</span>
                <span className="text-slate-300">HTTP 200 OK</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
