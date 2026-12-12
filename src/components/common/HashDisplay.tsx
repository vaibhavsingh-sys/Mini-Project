import React, { useState } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';

interface HashDisplayProps {
  hash: string;
  truncate?: boolean;
  length?: number;
  label?: string;
  isTx?: boolean;
  onExplorerClick?: () => void;
  className?: string;
}

export const HashDisplay: React.FC<HashDisplayProps> = ({
  hash,
  truncate = false,
  length = 12,
  label,
  isTx = false,
  onExplorerClick,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const displayText = truncate
    ? `${hash.substring(0, length)}...${hash.substring(hash.length - Math.min(8, length))}`
    : hash;

  return (
    <div className={`inline-flex items-center gap-1.5 group font-mono ${className}`}>
      {label && <span className="text-slate-400 text-xs font-sans mr-1">{label}:</span>}
      <code 
        title={hash}
        className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700/70 text-slate-200 text-xs tracking-tight break-all select-all font-mono hover:border-slate-500 transition-colors"
      >
        {displayText}
      </code>
      <button
        onClick={handleCopy}
        title="Copy cryptographic hash"
        className="p-1 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
        )}
      </button>
      {onExplorerClick && (
        <button
          onClick={onExplorerClick}
          title={isTx ? 'Inspect transaction on blockchain ledger' : 'View record details'}
          className="p-1 rounded text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
        </button>
      )}
    </div>
  );
};
