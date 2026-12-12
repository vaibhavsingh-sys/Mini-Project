import React, { useState } from 'react';
import { 
  Boxes, 
  ExternalLink, 
  Radio, 
  Cpu, 
  FileCode, 
  CheckCircle2, 
  Layers, 
  Activity, 
  Fuel, 
  Copy, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BlockchainAnchor } from '../types';
import { HashDisplay } from '../components/common/HashDisplay';
import { TransactionDetailDrawer } from '../components/blockchain/TransactionDetailDrawer';
import { ContractConsole } from '../components/blockchain/ContractConsole';

interface BlockchainPageProps {
  onNavigate: (route: string) => void;
  selectedTxHash?: string | null;
  onClearSelectedTx?: () => void;
}

export const BlockchainPage: React.FC<BlockchainPageProps> = ({
  onNavigate,
  selectedTxHash,
  onClearSelectedTx,
}) => {
  const { anchors, evidence, systemHealth } = useApp();
  const [selectedAnchor, setSelectedAnchor] = useState<BlockchainAnchor | null>(null);
  const [showContractCode, setShowContractCode] = useState(false);

  // If a tx was passed from elsewhere, open its drawer
  React.useEffect(() => {
    if (selectedTxHash) {
      const found = anchors.find(a => a.transactionHash.toLowerCase() === selectedTxHash.toLowerCase());
      if (found) setSelectedAnchor(found);
      onClearSelectedTx?.();
    }
  }, [selectedTxHash, anchors, onClearSelectedTx]);

  const latestBlock = anchors.reduce((max, a) => Math.max(max, a.blockNumber), 19482931);
  const totalGas = anchors.reduce((acc, a) => acc + (a.gasUsed || 84000), 0);

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Blockchain Anchor Ledger & Node Diagnostics
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Immutable Ethereum-compatible smart contract registry recording cryptographic SHA-256 evidence digests.
          </p>
        </div>

        <button
          onClick={() => setShowContractCode(!showContractCode)}
          className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-2"
        >
          <FileCode className="w-4 h-4 text-blue-400" />
          <span>{showContractCode ? 'Hide Contract Source' : 'View Solidity Smart Contract'}</span>
        </button>
      </div>

      {/* Testnet Mandatory Label Banner (Requirement 19 & 30) */}
      <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 flex items-center justify-between text-xs font-mono text-amber-200">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span>
          <div>
            <strong className="text-amber-300">DEMO / LOCAL TEST NETWORK ENVIRONMENT</strong>
            <p className="text-[11px] text-amber-300/80">
              Operating on Ethereum Local Testnet (Chain ID 31337 / Hardhat & Anvil EVM compatible). Hashes are immutably stored in the testnet contract.
            </p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-600/40 text-[10px] text-amber-300">
          CHAIN ID: 31337
        </span>
      </div>

      {/* Network Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0b0f17] border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 block uppercase">Node Connection</span>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-sm font-bold font-mono text-emerald-400">SYNCHRONIZED</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono mt-1 block">8 Active RPC Peers</span>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f17] border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 block uppercase">Latest Block Height</span>
          <p className="text-2xl font-bold font-mono text-slate-100 mt-1">#{latestBlock}</p>
          <span className="text-[10px] text-slate-400 font-mono mt-1 block">Avg block time: 1.2s</span>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f17] border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 block uppercase">Anchored Fingerprints</span>
          <p className="text-2xl font-bold font-mono text-blue-400 mt-1">{anchors.length} Hashes</p>
          <span className="text-[10px] text-slate-400 font-mono mt-1 block">0 Failed Transactions</span>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f17] border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 block uppercase">Total Gas Consumed</span>
          <p className="text-2xl font-bold font-mono text-slate-100 mt-1">{(totalGas / 1000).toFixed(0)}k Gas</p>
          <span className="text-[10px] text-slate-400 font-mono mt-1 block">Gas Price: 18.5 Gwei</span>
        </div>
      </div>

      {/* Contract Architecture Details */}
      <div className="p-5 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-3 text-xs font-mono">
        <h3 className="text-sm font-bold text-slate-200">Deployed Smart Contract Reference</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-800">
          <div>
            <span className="text-slate-400 block text-[11px]">Contract Name:</span>
            <strong className="text-slate-200">ChainShieldAnchor</strong> (v2.4.0)
          </div>
          <div className="md:pl-4">
            <span className="text-slate-400 block text-[11px]">Contract Address:</span>
            <code className="text-blue-400 break-all select-all">0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7</code>
          </div>
          <div className="md:pl-4">
            <span className="text-slate-400 block text-[11px]">Deployer / Owner:</span>
            <code className="text-slate-300 break-all select-all">0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</code>
          </div>
        </div>
      </div>

      {/* Interactive Solidity Contract Console */}
      <ContractConsole anchors={anchors} />

      {/* Solidity Contract Code Preview */}
      {showContractCode && (
        <div className="p-5 rounded-xl bg-[#0a0e16] border border-blue-500/40 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-blue-300 font-bold">ChainShieldAnchor.sol</span>
            <span className="text-[10px] font-mono text-slate-400">Solidity ^0.8.20 • OpenZeppelin compatible</span>
          </div>
          <pre className="text-xs font-mono text-slate-300 bg-black/60 p-4 rounded-lg overflow-x-auto max-h-96 leading-relaxed">
{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ChainShieldAnchor {
    address public immutable owner;
    
    struct EvidenceRecord {
        string evidenceId;
        string incidentId;
        bytes32 sha256Hash;
        uint256 anchoredTimestamp;
        address anchoredBy;
        uint256 blockNumber;
        bool exists;
    }

    mapping(string => EvidenceRecord) private _records;
    uint256 public totalAnchors;

    event EvidenceAnchored(
        string indexed evidenceId,
        string indexed incidentId,
        bytes32 indexed sha256Hash,
        address anchoredBy,
        uint256 timestamp,
        uint256 blockNumber
    );

    function anchorEvidence(
        string calldata evidenceId,
        string calldata incidentId,
        bytes32 sha256Hash,
        uint256 timestamp
    ) external returns (bool) {
        require(!_records[evidenceId].exists, "Evidence ID already anchored");
        
        _records[evidenceId] = EvidenceRecord({
            evidenceId: evidenceId,
            incidentId: incidentId,
            sha256Hash: sha256Hash,
            anchoredTimestamp: timestamp > 0 ? timestamp : block.timestamp,
            anchoredBy: msg.sender,
            blockNumber: block.number,
            exists: true
        });
        
        totalAnchors++;
        emit EvidenceAnchored(evidenceId, incidentId, sha256Hash, msg.sender, block.timestamp, block.number);
        return true;
    }

    function verifyHash(string calldata evidenceId, bytes32 currentHash)
        external
        view
        returns (bool isMatch, bytes32 originalHash, uint256 blockNumber)
    {
        require(_records[evidenceId].exists, "Evidence record not registered");
        bytes32 storedHash = _records[evidenceId].sha256Hash;
        return (storedHash == currentHash, storedHash, _records[evidenceId].blockNumber);
    }
}`}
          </pre>
        </div>
      )}

      {/* Anchors Registry Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0b0f17] overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between text-xs font-bold text-slate-200">
          <span>On-Chain Evidence Anchors ({anchors.length})</span>
          <span className="font-mono text-slate-400 text-[11px]">Click any row to open Transaction Receipt Drawer</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 bg-slate-900/40 text-slate-400 text-[11px] uppercase">
              <tr>
                <th className="py-3 px-4">Evidence ID</th>
                <th className="py-3 px-4">Case Docket</th>
                <th className="py-3 px-4">SHA-256 Digest</th>
                <th className="py-3 px-4">Transaction Hash (TxID)</th>
                <th className="py-3 px-4">Block</th>
                <th className="py-3 px-4">Gas</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {anchors.map(a => (
                <tr
                  key={a.id}
                  onClick={() => setSelectedAnchor(a)}
                  className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-semibold text-emerald-400">{a.evidenceId}</td>
                  <td className="py-3 px-4 text-blue-400 font-bold">{a.caseNumber}</td>
                  <td className="py-3 px-4">
                    <code className="text-slate-300 text-[11px]">{a.sha256.substring(0, 10)}...</code>
                  </td>
                  <td className="py-3 px-4">
                    <code className="text-blue-300 text-[11px]">{a.transactionHash.substring(0, 12)}...</code>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-200">#{a.blockNumber}</td>
                  <td className="py-3 px-4 text-slate-400">{a.gasUsed.toLocaleString()}</td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">{new Date(a.timestamp).toLocaleTimeString()}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-blue-400 hover:text-blue-300 text-xs inline-flex items-center gap-1">
                      Receipt →
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Detail Drawer */}
      {selectedAnchor && (
        <TransactionDetailDrawer
          anchor={selectedAnchor}
          onClose={() => setSelectedAnchor(null)}
          onViewEvidence={(evdId) => {
            setSelectedAnchor(null);
            onNavigate(`/evidence/${evdId}`);
          }}
        />
      )}
    </div>
  );
};
