import React from 'react';
import { 
  X, 
  Boxes, 
  CheckCircle2, 
  ExternalLink, 
  Hash, 
  Cpu, 
  Calendar, 
  ShieldCheck, 
  Fuel, 
  Layers,
  ArrowRight
} from 'lucide-react';
import { BlockchainAnchor } from '../../types';
import { HashDisplay } from '../common/HashDisplay';
import { Badge } from '../common/Badge';

interface TransactionDetailDrawerProps {
  anchor: BlockchainAnchor | null;
  onClose: () => void;
  onViewEvidence?: (evidenceId: string) => void;
}

export const TransactionDetailDrawer: React.FC<TransactionDetailDrawerProps> = ({
  anchor,
  onClose,
  onViewEvidence,
}) => {
  if (!anchor) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-xl bg-[#090d15] border-l border-slate-800 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-950 border border-blue-600/40 text-blue-400 flex items-center justify-center">
                <Boxes className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Blockchain Anchor Receipt</h3>
                <p className="text-[11px] font-mono text-slate-400">
                  EVM Smart Contract Transaction Detail
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Testnet Disclaimer Banner */}
          <div className="px-6 py-2.5 bg-amber-950/20 border-b border-amber-500/20 text-[11px] font-mono text-amber-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>LOCAL / TEST NETWORK (Chain ID 31337 — Hardhat / Anvil compatible)</span>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Status Summary */}
            <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">Execution Status</span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/40">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  CONFIRMED (Success)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">Block Height</span>
                <span className="text-xs font-mono font-bold text-slate-200">#{anchor.blockNumber}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">Block Confirmations</span>
                <span className="text-xs font-mono text-emerald-400">{anchor.confirmations || 32}+ Confirmations</span>
              </div>
            </div>

            {/* Cryptographic Identifiers */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                Transaction & Hash Identifiers
              </h4>

              <div className="space-y-3 text-xs font-mono">
                <div className="p-3 rounded bg-charcoal-900 border border-slate-800">
                  <span className="text-slate-400 block text-[11px] mb-1">Transaction Hash (TxID):</span>
                  <HashDisplay hash={anchor.transactionHash} truncate={false} isTx={true} />
                </div>

                <div className="p-3 rounded bg-charcoal-900 border border-slate-800">
                  <span className="text-slate-400 block text-[11px] mb-1">Anchored Evidence SHA-256 Digest:</span>
                  <HashDisplay hash={anchor.sha256} truncate={false} />
                </div>

                <div className="p-3 rounded bg-charcoal-900 border border-slate-800">
                  <span className="text-slate-400 block text-[11px] mb-1">Contract Address (Target):</span>
                  <code className="text-blue-400 break-all select-all">{anchor.contractAddress}</code>
                </div>
              </div>
            </div>

            {/* Transaction Parameters & Gas */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                Execution Metadata
              </h4>

              <div className="rounded-lg border border-slate-800 bg-charcoal-900/60 divide-y divide-slate-800 text-xs font-mono">
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400">Caller (From):</span>
                  <code className="text-slate-300 text-[11px]">{anchor.uploader}</code>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400">Timestamp:</span>
                  <span className="text-slate-300">{new Date(anchor.timestamp).toLocaleString()}</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400">Gas Consumed:</span>
                  <span className="text-slate-300">{anchor.gasUsed.toLocaleString()} units</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400">Incident Reference:</span>
                  <span className="text-blue-400 font-semibold">{anchor.caseNumber || anchor.incidentId}</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400">Associated Evidence ID:</span>
                  <span className="text-emerald-400 font-semibold">{anchor.evidenceId}</span>
                </div>
              </div>
            </div>

            {/* Smart Contract Call Signature */}
            <div className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2">
              <span className="text-[11px] font-mono uppercase text-slate-400 block">
                Smart Contract ABI Call Signature
              </span>
              <pre className="text-[11px] font-mono text-cyan-300 bg-black/60 p-3 rounded overflow-x-auto">
{`ChainShieldAnchor.anchorEvidence(
  evidenceId: "${anchor.evidenceId}",
  incidentId: "${anchor.incidentId}",
  sha256Hash: 0x${anchor.sha256},
  timestamp: ${Math.floor(new Date(anchor.timestamp).getTime() / 1000)}
)`}
              </pre>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between">
            {onViewEvidence && (
              <button
                onClick={() => {
                  onClose();
                  onViewEvidence(anchor.evidenceId);
                }}
                className="px-3.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <span>Jump to Evidence Record</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold ml-auto"
            >
              Close Drawer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
