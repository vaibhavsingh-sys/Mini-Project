import React, { useState } from 'react';
import { Terminal, Play, CheckCircle2, AlertOctagon, HelpCircle, Code2 } from 'lucide-react';
import { BlockchainAnchor } from '../../types';

interface ContractConsoleProps {
  anchors: BlockchainAnchor[];
}

export const ContractConsole: React.FC<ContractConsoleProps> = ({ anchors }) => {
  const [selectedFunction, setSelectedFunction] = useState<'getAnchor' | 'verifyHash' | 'hasAnchor'>('getAnchor');
  const [evidenceIdInput, setEvidenceIdInput] = useState(anchors.length > 0 ? anchors[0].evidenceId : 'evd_email_dump');
  const [hashInput, setHashInput] = useState(anchors.length > 0 ? anchors[0].sha256 : '');
  const [queryOutput, setQueryOutput] = useState<any | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const handleExecute = async () => {
    setIsExecuting(true);
    await new Promise(r => setTimeout(r, 300));

    const targetAnchor = anchors.find(a => a.evidenceId.toLowerCase() === evidenceIdInput.trim().toLowerCase());

    if (selectedFunction === 'getAnchor') {
      if (!targetAnchor) {
        setQueryOutput({
          revertReason: "ChainShield: Evidence ID not found in anchor ledger",
          statusCode: "0x08c379a0 (Panic / Revert)",
          success: false,
        });
      } else {
        setQueryOutput({
          status: "0x1 (SUCCESS)",
          gasUsed: "21,438 gas",
          decodedOutput: {
            evidenceId: targetAnchor.evidenceId,
            incidentId: targetAnchor.caseNumber || targetAnchor.incidentId,
            sha256Hash: `0x${targetAnchor.sha256}`,
            anchoredTimestamp: Math.floor(new Date(targetAnchor.timestamp).getTime() / 1000),
            anchoredBy: targetAnchor.uploader,
            blockNumber: targetAnchor.blockNumber,
            exists: true,
          },
          rawBytes32: `0x${targetAnchor.sha256}`,
          confirmedInBlock: targetAnchor.blockNumber,
        });
      }
    } else if (selectedFunction === 'verifyHash') {
      if (!targetAnchor) {
        setQueryOutput({
          revertReason: "ChainShield: Evidence record not registered",
          statusCode: "REVERT",
          success: false,
        });
      } else {
        const cleanInput = hashInput.toLowerCase().replace(/^0x/, '');
        const isMatch = targetAnchor.sha256.toLowerCase() === cleanInput;
        setQueryOutput({
          status: "0x1 (SUCCESS)",
          gasUsed: "14,820 gas",
          decodedOutput: {
            isMatch: isMatch,
            originalHash: `0x${targetAnchor.sha256}`,
            blockNumber: targetAnchor.blockNumber,
          },
          evaluation: isMatch ? "CRYPTOGRAPHIC MATCH (VERIFIED)" : "HASH DIVERGENCE (MISMATCH)",
        });
      }
    } else if (selectedFunction === 'hasAnchor') {
      const exists = !!targetAnchor;
      setQueryOutput({
        status: "0x1 (SUCCESS)",
        gasUsed: "8,204 gas",
        decodedOutput: {
          exists: exists,
        },
      });
    }

    setIsExecuting(false);
  };

  return (
    <div className="p-5 rounded-xl bg-[#090d15] border border-slate-800 space-y-4 font-mono text-xs">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="font-bold text-slate-200">Interactive Solidity Contract Console</span>
          <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/50 text-[10px] text-cyan-300">
            Chain 31337 RPC
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          Target: <code className="text-blue-400">0x8920...43e7</code>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-slate-400 mb-1 text-[11px]">Select View Function:</label>
          <select
            value={selectedFunction}
            onChange={e => {
              setSelectedFunction(e.target.value as any);
              setQueryOutput(null);
            }}
            className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="getAnchor">getAnchor(string evidenceId)</option>
            <option value="verifyHash">verifyHash(string evidenceId, bytes32 currentHash)</option>
            <option value="hasAnchor">hasAnchor(string evidenceId)</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-400 mb-1 text-[11px]">evidenceId (calldata):</label>
          <input
            type="text"
            value={evidenceIdInput}
            onChange={e => setEvidenceIdInput(e.target.value)}
            placeholder="e.g. evd_email_dump"
            className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        {selectedFunction === 'verifyHash' && (
          <div>
            <label className="block text-slate-400 mb-1 text-[11px]">currentHash (bytes32):</label>
            <input
              type="text"
              value={hashInput}
              onChange={e => setHashInput(e.target.value)}
              placeholder="e.g. 9f86d081884c7d..."
              className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2 text-slate-400 text-[11px]">
          <span>Quick Select:</span>
          {anchors.slice(0, 3).map(a => (
            <button
              key={a.id}
              onClick={() => {
                setEvidenceIdInput(a.evidenceId);
                setHashInput(a.sha256);
              }}
              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 text-[10px]"
            >
              {a.evidenceId}
            </button>
          ))}
        </div>

        <button
          onClick={handleExecute}
          disabled={isExecuting}
          className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/20 disabled:opacity-50"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{isExecuting ? 'Calling RPC...' : 'Execute Call'}</span>
        </button>
      </div>

      {queryOutput && (
        <div className="mt-3 p-3.5 rounded bg-black/60 border border-slate-800 text-xs space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-[11px] pb-1 border-b border-slate-800">
            <span className="text-slate-400">EVM Call Result:</span>
            <span className={queryOutput.revertReason ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
              {queryOutput.status || queryOutput.statusCode}
            </span>
          </div>

          <pre className="text-[11px] text-cyan-300 overflow-x-auto leading-relaxed select-all">
            {JSON.stringify(queryOutput, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};
