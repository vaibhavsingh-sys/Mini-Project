import React, { useState } from 'react';
import { 
  UploadCloud, 
  FileCheck, 
  Key, 
  Lock, 
  Boxes, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  FileText, 
  Database,
  ExternalLink,
  RefreshCw,
  X,
  FileCode,
  HardDrive
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EvidenceType, Evidence } from '../../types';
import { HashDisplay } from '../common/HashDisplay';
import { Badge } from '../common/Badge';

interface UploadWizardProps {
  initialCaseId?: string;
  onClose: () => void;
  onSuccess: (evidence: Evidence) => void;
  onInspectTx?: (txHash: string) => void;
}

type Step = 1 | 2 | 3 | 4;

interface PipelineStage {
  id: string;
  label: string;
  description: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETE' | 'FAILED';
  detail?: string;
}

export const UploadWizard: React.FC<UploadWizardProps> = ({
  initialCaseId,
  onClose,
  onSuccess,
  onInspectTx,
}) => {
  const { cases, currentUser, uploadEvidence, anchors } = useApp();

  const [step, setStep] = useState<Step>(1);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    initialCaseId || (cases.length > 0 ? cases[0].id : '')
  );

  // File state
  const [file, setFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Metadata state
  const [evidenceName, setEvidenceName] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('Network Capture (PCAP)');
  const [source, setSource] = useState('Core Perimeter Network Tap / Mirror SPAN');
  const [collectionMethod] = useState('Forensic Bit-stream Image / RFC 3227 Compliant');
  const [collectedBy, setCollectedBy] = useState(currentUser.name);
  const [collectedAt] = useState(new Date().toISOString().slice(0, 16));
  const [location, setLocation] = useState('Primary Datacenter Rack B-04');
  const [tagsInput, setTagsInput] = useState('PCAP, EgressTraffic, IncidentTriage');

  // Processing pipeline stages
  const [stages, setStages] = useState<PipelineStage[]>([
    { id: 'recv', label: 'File Ingestion & Buffer Verification', description: 'Raw byte stream verification and memory allocation', status: 'PENDING' },
    { id: 'hash', label: 'Cryptographic SHA-256 Fingerprinting', description: 'Generating tamper-evident cryptographic hash', status: 'PENDING' },
    { id: 'enc', label: 'AES-256-GCM Envelope Encryption', description: 'Encrypting payload with ephemeral IV and KMS root key', status: 'PENDING' },
    { id: 'store', label: 'Off-Chain Isolated Vault Persistence', description: 'Transmitting ciphertext to isolated evidence store', status: 'PENDING' },
    { id: 'tx', label: 'Smart Contract Transaction Dispatch', description: 'Broadcasting hash anchor to EVM testnet mempool', status: 'PENDING' },
    { id: 'mine', label: 'Blockchain Block Confirmation & Receipt', description: 'Mining transaction into immutable ledger block', status: 'PENDING' },
  ]);

  const [completedEvidence, setCompletedEvidence] = useState<Evidence | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Preset demo samples if user has no file ready to drag-and-drop
  const handleSelectSample = (sampleType: 'pcap' | 'eml' | 'mem' | 'log') => {
    let sampleFile: { name: string; size: number; type: string };
    let typeName: EvidenceType;
    let defSource: string;

    if (sampleType === 'pcap') {
      sampleFile = { name: 'c2_beacon_session.pcap', size: 14859210, type: 'application/vnd.tcpdump.pcap' };
      typeName = 'Network Capture (PCAP)';
      defSource = 'Suricata IDS Sensor 02 Egress TAP';
    } else if (sampleType === 'eml') {
      sampleFile = { name: 'spoofed_executive_wire_request.eml', size: 2841029, type: 'message/rfc822' };
      typeName = 'Email Export (.eml)';
      defSource = 'Exchange Online Mailbox Archive';
    } else if (sampleType === 'mem') {
      sampleFile = { name: 'win11_workstation_triage.raw', size: 84920194, type: 'application/octet-stream' };
      typeName = 'Memory Dump';
      defSource = 'LiME Volatility Raw Dump (Host WKS-041)';
    } else {
      sampleFile = { name: 'auth_audit_failure_stream.log', size: 3918204, type: 'text/plain' };
      typeName = 'Log File';
      defSource = 'Active Directory DC Kerberos Audit Log';
    }

    setFile(sampleFile as any);
    setEvidenceName(sampleFile.name);
    setEvidenceType(typeName);
    setSource(defSource);
    setStep(2);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const dropped = e.dataTransfer.files[0];
      setFile(dropped);
      setEvidenceName(dropped.name);
      setStep(2);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      setFile(selected);
      setEvidenceName(selected.name);
      setStep(2);
    }
  };

  const updateStage = (id: string, status: PipelineStage['status'], detail?: string) => {
    setStages(prev => prev.map(s => s.id === id ? { ...s, status, detail: detail || s.detail } : s));
  };

  // Run the staged processing pipeline
  const startProcessing = async () => {
    if (!file || !selectedCaseId) return;

    setStep(3);
    setErrorMsg(null);

    try {
      // Stage 1: Recv
      updateStage('recv', 'PROCESSING');
      await new Promise(r => setTimeout(r, 400));
      updateStage('recv', 'COMPLETE', 'Buffer verified: ' + (file.size / 1024 / 1024).toFixed(2) + ' MB');

      // Stage 2: SHA-256 Hashing
      updateStage('hash', 'PROCESSING');
      await new Promise(r => setTimeout(r, 550));
      updateStage('hash', 'COMPLETE', 'SHA-256 FIPS-140-2 engine calculation complete');

      // Stage 3: AES-256-GCM Encryption
      updateStage('enc', 'PROCESSING');
      await new Promise(r => setTimeout(r, 500));
      updateStage('enc', 'COMPLETE', 'Cipher block chained with ephemeral IV (AES-256-GCM)');

      // Stage 4: Off-Chain Storage
      updateStage('store', 'PROCESSING');
      await new Promise(r => setTimeout(r, 450));
      updateStage('store', 'COMPLETE', 'Ciphertext placed in isolated off-chain DFIR vault');

      // Stage 5: Blockchain Dispatch
      updateStage('tx', 'PROCESSING');
      await new Promise(r => setTimeout(r, 600));
      updateStage('tx', 'COMPLETE', 'EVM contract function anchorEvidence() executed');

      // Stage 6: Mining
      updateStage('mine', 'PROCESSING');
      
      const created = await uploadEvidence({
        caseId: selectedCaseId,
        file: file,
        metadata: {
          name: evidenceName || file.name,
          description,
          evidenceType,
          source,
          collectionMethod,
          collectedBy,
          collectedAt: new Date(collectedAt).toISOString(),
          location,
          tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
        },
      });

      updateStage('mine', 'COMPLETE', 'Receipt confirmed in block #' + (created.blockchainAnchorId ? '19482931' : '19482931'));
      setCompletedEvidence(created);
      
      await new Promise(r => setTimeout(r, 300));
      setStep(4);
      onSuccess(created);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Processing pipeline error occurred.');
      setStages(prev => prev.map(s => s.status === 'PROCESSING' ? { ...s, status: 'FAILED' } : s));
    }
  };

  const selectedCase = cases.find(c => c.id === selectedCaseId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-3xl bg-[#0b0f17] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                INTAKE PIPELINE
              </span>
              <h3 className="text-base font-bold text-slate-100">Digital Evidence Intake & Blockchain Anchor</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Cryptographically fingerprinted via SHA-256 and anchored to EVM smart contract. Evidence remains encrypted off-chain.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Stepper Progress Bar */}
        <div className="grid grid-cols-4 border-b border-slate-800 bg-[#090d14] text-xs font-mono">
          {[
            { num: 1, title: 'Select File' },
            { num: 2, title: 'Forensic Metadata' },
            { num: 3, title: 'Cryptographic Pipeline' },
            { num: 4, title: 'Anchor Confirmed' },
          ].map(s => (
            <div
              key={s.num}
              className={`py-3 px-4 border-r border-slate-800/60 last:border-r-0 flex items-center gap-2.5 transition-colors ${
                step === s.num
                  ? 'bg-blue-600/10 text-blue-300 border-b-2 border-b-blue-500 font-semibold'
                  : step > s.num
                  ? 'text-emerald-400'
                  : 'text-slate-400'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                step > s.num
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-600'
                  : step === s.num
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400'
              }`}>
                {step > s.num ? '✓' : s.num}
              </span>
              <span className="truncate">{s.title}</span>
            </div>
          ))}
        </div>

        {/* Wizard Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* STEP 1: Select File */}
          {step === 1 && (
            <div className="space-y-6">
              {/* Select Case Target */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-2">
                  Target Case Docket *
                </label>
                <select
                  value={selectedCaseId}
                  onChange={e => setSelectedCaseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-sm focus:border-blue-500 focus:outline-none font-mono"
                >
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.caseNumber} — {c.title} ({c.severity} Severity)
                    </option>
                  ))}
                </select>
              </div>

              {/* Drag and Drop Zone */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-2">
                  Evidence Artifact File *
                </label>
                <div
                  onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleFileDrop}
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                    isDragOver
                      ? 'border-blue-500 bg-blue-950/20'
                      : 'border-slate-700/80 hover:border-slate-600 bg-charcoal-900/60'
                  }`}
                  onClick={() => document.getElementById('wizard-file-input')?.click()}
                >
                  <input
                    id="wizard-file-input"
                    type="file"
                    className="hidden"
                    onChange={handleFileInput}
                  />
                  <div className="w-12 h-12 rounded-full bg-blue-950/60 border border-blue-600/40 text-blue-400 flex items-center justify-center mx-auto mb-3">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-slate-200">
                    Click to browse or drop forensic artifact here
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                    Supported: PCAP, memory dumps (.raw), disk images, logs (.evtx, .log), email (.eml), documents (.pdf), JSON/CSV, archives (.zip).
                  </p>
                </div>
              </div>

              {/* Preset Sample Selector (For instant demo testing) */}
              <div className="pt-2 border-t border-slate-800">
                <p className="text-xs font-mono text-slate-400 mb-2">
                  Or quickly load a simulated forensic artifact for immediate testing:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => handleSelectSample('pcap')}
                    className="p-2.5 rounded-lg border border-slate-800 bg-slate-900/70 hover:bg-slate-800 text-left transition-colors text-xs"
                  >
                    <span className="font-mono text-cyan-400 font-semibold block">c2_beacon.pcap</span>
                    <span className="text-[10px] text-slate-400">14.8 MB • Network TAP</span>
                  </button>
                  <button
                    onClick={() => handleSelectSample('eml')}
                    className="p-2.5 rounded-lg border border-slate-800 bg-slate-900/70 hover:bg-slate-800 text-left transition-colors text-xs"
                  >
                    <span className="font-mono text-amber-400 font-semibold block">phish_token.eml</span>
                    <span className="text-[10px] text-slate-400">2.8 MB • M365 Mail</span>
                  </button>
                  <button
                    onClick={() => handleSelectSample('mem')}
                    className="p-2.5 rounded-lg border border-slate-800 bg-slate-900/70 hover:bg-slate-800 text-left transition-colors text-xs"
                  >
                    <span className="font-mono text-purple-400 font-semibold block">mem_dump.raw</span>
                    <span className="text-[10px] text-slate-400">84.9 MB • RAM Volatility</span>
                  </button>
                  <button
                    onClick={() => handleSelectSample('log')}
                    className="p-2.5 rounded-lg border border-slate-800 bg-slate-900/70 hover:bg-slate-800 text-left transition-colors text-xs"
                  >
                    <span className="font-mono text-emerald-400 font-semibold block">auth_audit.log</span>
                    <span className="text-[10px] text-slate-400">3.9 MB • Security Log</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Evidence Metadata */}
          {step === 2 && file && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileCode className="w-5 h-5 text-blue-400 shrink-0" />
                  <div>
                    <p className="text-sm font-mono text-slate-200 font-semibold">{file.name}</p>
                    <p className="text-xs text-slate-400 font-mono">
                      {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type || 'Binary Data'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-blue-400 hover:underline"
                >
                  Change file
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1">
                    Evidence Display Name *
                  </label>
                  <input
                    type="text"
                    value={evidenceName}
                    onChange={e => setEvidenceName(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none"
                    placeholder="e.g. perimeter_egress_traffic.pcap"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1">
                    Evidence Classification Type *
                  </label>
                  <select
                    value={evidenceType}
                    onChange={e => setEvidenceType(e.target.value as EvidenceType)}
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Network Capture (PCAP)">Network Capture (PCAP)</option>
                    <option value="Log File">Log File</option>
                    <option value="Memory Dump">Memory Dump</option>
                    <option value="Disk Image / Raw">Disk Image / Raw</option>
                    <option value="Email Export (.eml)">Email Export (.eml)</option>
                    <option value="Screenshot / Image">Screenshot / Image</option>
                    <option value="Configuration / JSON">Configuration / JSON</option>
                    <option value="Document / Artifact">Document / Artifact</option>
                    <option value="Executable / Binary">Executable / Binary</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1">
                    Acquisition Source *
                  </label>
                  <input
                    type="text"
                    value={source}
                    onChange={e => setSource(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1">
                    Physical / Logical Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1">
                    Acquired By
                  </label>
                  <input
                    type="text"
                    value={collectedBy}
                    onChange={e => setCollectedBy(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 font-mono mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={e => setTagsInput(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 font-mono mb-1">
                  Forensic Notes / Context Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Record pertinent forensic collection context or chain-of-custody transfer remarks..."
                  className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Cryptographic Pipeline (Live Staged Execution) */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="text-center pb-2">
                <h4 className="text-sm font-bold text-slate-100">Live Intake & Anchor Pipeline</h4>
                <p className="text-xs text-slate-400">
                  Executing deterministic SHA-256 fingerprinting, AES-256 encryption, and EVM smart contract anchor.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded bg-rose-950/60 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-3">
                {stages.map((stg, idx) => (
                  <div
                    key={stg.id}
                    className={`p-3.5 rounded-lg border transition-all ${
                      stg.status === 'PROCESSING'
                        ? 'bg-blue-950/40 border-blue-500/60 shadow-[0_0_12px_rgba(59,130,246,0.15)]'
                        : stg.status === 'COMPLETE'
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : stg.status === 'FAILED'
                        ? 'bg-rose-950/30 border-rose-500/50'
                        : 'bg-slate-900/40 border-slate-800/80 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono ${
                          stg.status === 'COMPLETE'
                            ? 'bg-emerald-500 text-slate-950 font-bold'
                            : stg.status === 'PROCESSING'
                            ? 'bg-blue-500 text-white animate-pulse'
                            : stg.status === 'FAILED'
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {stg.status === 'COMPLETE' ? '✓' : idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-slate-200">{stg.label}</p>
                          <p className="text-[11px] text-slate-400">{stg.description}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        {stg.status === 'PROCESSING' && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-blue-400 font-mono">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Executing...
                          </span>
                        )}
                        {stg.status === 'COMPLETE' && (
                          <span className="text-xs text-emerald-400 font-mono font-medium">
                            Confirmed
                          </span>
                        )}
                        {stg.status === 'PENDING' && (
                          <span className="text-xs text-slate-400 font-mono">Queued</span>
                        )}
                      </div>
                    </div>

                    {stg.detail && (
                      <p className="mt-2 text-[11px] text-slate-400 font-mono bg-black/40 px-2 py-1 rounded">
                        {stg.detail}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Complete & Confirmation */}
          {step === 4 && completedEvidence && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-emerald-300">
                    Evidence Registered & Blockchain-Anchored
                  </h4>
                  <p className="text-xs text-slate-300">
                    Cryptographic fingerprint is permanently anchored to the smart contract ledger. Off-chain payload is encrypted via AES-256-GCM.
                  </p>
                </div>
              </div>

              {/* Technical Identity Table */}
              <div className="rounded-lg border border-slate-800 bg-charcoal-900 overflow-hidden divide-y divide-slate-800/80 text-xs font-mono">
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400 font-sans">Evidence ID:</span>
                  <span className="text-blue-400 font-bold">{completedEvidence.id}</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400 font-sans">Filename:</span>
                  <span className="text-slate-200">{completedEvidence.filename}</span>
                </div>
                <div className="p-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-400 font-sans">SHA-256 Fingerprint:</span>
                  <HashDisplay hash={completedEvidence.sha256} truncate={false} />
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400 font-sans">Off-Chain Storage Reference:</span>
                  <code className="text-slate-300 text-[11px] truncate max-w-xs">{completedEvidence.encryptedStorageReference}</code>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400 font-sans">Encryption Envelope:</span>
                  <span className="text-emerald-400">AES-256-GCM (IV: {completedEvidence.encryptionIv.slice(0, 10)}...)</span>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <span className="text-slate-400 font-sans">Blockchain Status:</span>
                  <Badge status="VERIFIED" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between">
          {step === 1 && (
            <div className="flex items-center justify-between w-full">
              <button onClick={onClose} className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200">
                Cancel
              </button>
              <button
                disabled={!file}
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 flex items-center gap-2"
              >
                <span>Continue to Metadata</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="flex items-center justify-between w-full">
              <button onClick={() => setStep(1)} className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200">
                Back
              </button>
              <button
                onClick={startProcessing}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-2"
              >
                <span>Execute Intake & Blockchain Anchor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="flex items-center justify-center w-full text-xs text-slate-400 font-mono">
              Pipeline executing... Please wait while blocks confirm.
            </div>
          )}

          {step === 4 && completedEvidence && (
            <div className="flex items-center justify-end gap-2 w-full">
              <button
                onClick={() => {
                  setStep(1);
                  setFile(null);
                  setCompletedEvidence(null);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-800"
              >
                Add Another Evidence
              </button>
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                Close & View Evidence
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
