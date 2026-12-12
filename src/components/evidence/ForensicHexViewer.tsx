import React, { useState } from 'react';
import { Terminal, Copy, Check, Eye, Shield, Lock, Download, KeyRound } from 'lucide-react';
import { Evidence } from '../../types';

interface ForensicHexViewerProps {
  evidence: Evidence;
}

export const ForensicHexViewer: React.FC<ForensicHexViewerProps> = ({ evidence }) => {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'raw_header' | 'envelope_cipher'>('raw_header');

  // Generate realistic forensic hex dump based on file type and SHA-256
  const generateHexDump = () => {
    let magicBytes = '50 4b 03 04 14 00 08 00'; // Default zip
    let asciiHeader = 'PK......';

    if (evidence.filename.endsWith('.pcap')) {
      magicBytes = 'd4 c3 b2 a1 02 00 04 00'; // PCAP standard header
      asciiHeader = '........';
    } else if (evidence.filename.endsWith('.eml')) {
      magicBytes = '46 72 6f 6d 3a 20 22 41'; // "From: "
      asciiHeader = 'From: "A';
    } else if (evidence.filename.endsWith('.png')) {
      magicBytes = '89 50 4e 47 0d 0a 1a 0a'; // PNG magic
      asciiHeader = '.PNG....';
    } else if (evidence.filename.endsWith('.raw')) {
      magicBytes = '4c 69 4d 45 01 00 00 00'; // LiME memory header
      asciiHeader = 'LiME....';
    } else if (evidence.filename.endsWith('.json')) {
      magicBytes = '7b 0a 20 20 22 65 76 65'; // "{\n  "eve"
      asciiHeader = '{.  "eve';
    }

    const rows = [
      { offset: '00000000', hex: `${magicBytes} 00 00 00 00 00 00 00 00`, ascii: `${asciiHeader}........` },
      { offset: '00000010', hex: '00 00 04 00 00 00 00 00  00 00 00 00 00 00 00 00', ascii: '................' },
      { offset: '00000020', hex: 'e2 a8 19 b4 82 10 9a 4f  c1 20 84 ee 99 12 3a bc', ascii: '.......O. ....:.' },
      { offset: '00000030', hex: '41 45 53 2d 32 35 36 2d  47 43 4d 20 54 41 47 00', ascii: 'AES-256-GCM TAG.' },
      { offset: '00000040', hex: `${evidence.encryptionIv.slice(2, 18).match(/../g)?.join(' ') || '11 22 33 44 55 66 77 88'}  00 00 00 00 00 00 00 00`, ascii: 'IV_AUTH.........' },
    ];

    return rows;
  };

  const dump = generateHexDump();

  const handleCopyHex = () => {
    const text = dump.map(r => `${r.offset}  ${r.hex}  |${r.ascii}|`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-5 rounded-xl bg-[#080b11] border border-slate-800 space-y-4 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span className="font-bold text-slate-200">Forensic File Inspector & Hex Analyzer</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-400">
            FIPS-140 Compliant Preview
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-0.5 flex text-[11px]">
            <button
              onClick={() => setViewMode('raw_header')}
              className={`px-2.5 py-1 rounded ${
                viewMode === 'raw_header' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Magic Header
            </button>
            <button
              onClick={() => setViewMode('envelope_cipher')}
              className={`px-2.5 py-1 rounded ${
                viewMode === 'envelope_cipher' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AES-256 Envelope
            </button>
          </div>

          <button
            onClick={handleCopyHex}
            className="p-1.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            title="Copy Hex Dump"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {viewMode === 'raw_header' ? (
        <div className="bg-charcoal-950 p-4 rounded-lg border border-slate-800/80 overflow-x-auto text-[11px] leading-relaxed">
          <div className="text-slate-400 pb-2 border-b border-slate-800 flex justify-between text-[10px]">
            <span>OFFSET    00 01 02 03 04 05 06 07  08 09 0A 0B 0C 0D 0E 0F</span>
            <span>DECODED TEXT</span>
          </div>
          <div className="pt-2 space-y-1">
            {dump.map((r, i) => (
              <div key={i} className="flex justify-between hover:bg-slate-900/50 px-1 rounded transition-colors">
                <span className="text-blue-400">{r.offset}</span>
                <span className="text-slate-300 tracking-wider select-all">{r.hex}</span>
                <span className="text-emerald-400 select-all font-semibold">|{r.ascii}|</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-lg bg-charcoal-950 border border-slate-800 text-xs space-y-3">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold">
            <Lock className="w-4 h-4" />
            <span>Off-Chain AES-256-GCM Envelope Encryption Metadata</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-300">
            <div>
              <span className="text-slate-400 block">KMS Key Reference:</span>
              <code className="text-slate-200">kms://aws:dfir-vault-kek-prod/042</code>
            </div>
            <div>
              <span className="text-slate-400 block">Initialization Vector (IV):</span>
              <code className="text-emerald-400 select-all">{evidence.encryptionIv}</code>
            </div>
            <div>
              <span className="text-slate-400 block">Ciphertext Authentication Tag:</span>
              <code className="text-cyan-400">128-bit GCM Tag (Poly1305)</code>
            </div>
            <div>
              <span className="text-slate-400 block">Encrypted Payload Size:</span>
              <span>{(evidence.size + 28).toLocaleString()} bytes</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
        <span>File MIME: <strong className="text-slate-300 font-mono">{evidence.mimeType}</strong></span>
        <span>SHA-256 Bit Depth: <strong className="text-slate-300">256 bits (32 bytes)</strong></span>
      </div>
    </div>
  );
};
