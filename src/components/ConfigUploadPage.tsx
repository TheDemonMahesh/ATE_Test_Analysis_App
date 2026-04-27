import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, AlertCircle, Cpu, Check, HardDrive, Sparkles, Shield } from 'lucide-react';
import type { ConfigData } from '../data/mockData';

interface Vendor {
  name: string;
  file: string;
}

interface ConfigUploadPageProps {
  username: string;
  vendor: Vendor;
  onConfigUpload: (file: File, config: ConfigData) => void;
}

function FloatingParticle({ delay, x, y, size }: { delay: number; x: string; y: string; size: number }) {
  return (
    <motion.div
      className="absolute rounded-full bg-cyan-400/20"
      style={{ left: x, top: y, width: size, height: size }}
      animate={{ y: [0, -30, 0], opacity: [0.2, 0.6, 0.2], scale: [1, 1.3, 1] }}
      transition={{ duration: 4 + Math.random() * 3, repeat: Infinity, delay, ease: 'easeInOut' }}
    />
  );
}

export default function ConfigUploadPage({ username, vendor, onConfigUpload }: ConfigUploadPageProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [parsedConfig, setParsedConfig] = useState<ConfigData | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndParse = (f: File): boolean => {
    const validExtensions = ['.txt', '.csv', '.json', '.xml', '.cfg', '.config'];
    const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase();
    if (!validExtensions.includes(ext)) {
      setError('Invalid file format. Please upload a config file (.txt, .csv, .json, .xml, .cfg)');
      return false;
    }
    if (f.size > 50 * 1024 * 1024) {
      setError('File size exceeds 50MB limit');
      return false;
    }
    setError('');
    return true;
  };

  const readAndParseFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = String(e.target?.result || '');
      const config = parseConfigFile(content);
      setParsedConfig(config);
    };
    reader.readAsText(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const f = e.dataTransfer.files[0];
      if (validateAndParse(f)) {
        setFile(f);
        readAndParseFile(f);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      if (validateAndParse(f)) {
        setFile(f);
        readAndParseFile(f);
      }
    }
  };

  const handleUpload = () => {
    if (!file) {
      setError('Please select a config file');
      return;
    }
    if (!parsedConfig) {
      setError('Parsing config file... please wait');
      return;
    }
    onConfigUpload(file, parsedConfig);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30" style={{ backgroundImage: 'url(/login-bg.jpg)' }} />
      <div className="absolute inset-0 bg-slate-950/80" />
      
      {/* Animated orbs */}
      <motion.div className="absolute w-96 h-96 rounded-full bg-violet-600/15 blur-3xl" style={{ top: '5%', left: '5%' }}
        animate={{ x: [0, 50, 0], y: [0, 30, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl" style={{ bottom: '10%', right: '10%' }}
        animate={{ x: [0, -40, 0], y: [0, -20, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />
      
      <FloatingParticle delay={0} x="15%" y="20%" size={4} />
      <FloatingParticle delay={1.5} x="80%" y="30%" size={3} />
      <FloatingParticle delay={0.8} x="25%" y="70%" size={5} />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white">AI Test Agent</h1>
            <p className="text-[10px] text-slate-400">Semiconductor Analytics</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <HardDrive className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-300">{vendor.name}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-xs text-slate-400">User:</span>
            <span className="text-xs text-white">{username}</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/30"
            >
              <Sparkles className="w-8 h-8 text-white" />
            </motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">Upload Configuration File</h2>
            <p className="text-slate-400 text-sm">Upload your block configuration file to proceed to the dashboard</p>
          </div>

          <div
            className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${
              dragActive
                ? 'border-cyan-500 bg-cyan-500/10'
                : file
                ? 'border-emerald-500/50 bg-emerald-500/5'
                : 'border-white/20 hover:border-white/40 bg-white/5'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" className="hidden" onChange={handleChange} accept=".txt,.csv,.json,.xml,.cfg,.config" />
            {file ? (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-emerald-400" />
                </div>
                <p className="text-white font-medium text-lg">{file.name}</p>
                <p className="text-slate-400 text-sm mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                {parsedConfig && (
                  <div className="mt-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-left w-full max-w-xs">
                    <p className="text-xs text-emerald-400 font-medium mb-1">Config Parsed:</p>
                    <p className="text-[11px] text-slate-400">Blocks: {parsedConfig.blocks.join(', ')}</p>
                    <p className="text-[11px] text-slate-400">Tests: {parsedConfig.tests.join(', ')}</p>
                  </div>
                )}
                <div className="flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-xs text-emerald-400">Ready to process</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-violet-500/20 flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-violet-400" />
                </div>
                <p className="text-white font-medium text-lg">Drop your config file here</p>
                <p className="text-slate-400 text-sm mt-1">or click to browse</p>
                <p className="text-slate-600 text-xs mt-3">Supported: .txt, .csv, .json, .xml, .cfg</p>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 flex items-center justify-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.01, boxShadow: '0 0 30px rgba(139,92,246,0.3)' }}
            whileTap={{ scale: 0.99 }}
            onClick={handleUpload}
            disabled={!file || !parsedConfig}
            className="w-full mt-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-500 via-purple-600 to-cyan-500 text-white font-semibold shadow-lg shadow-violet-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all relative overflow-hidden"
          >
            <span className="relative z-10">Process Config & Open Dashboard</span>
          </motion.button>

          <div className="flex items-center justify-center gap-2 mt-4">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] text-slate-500">Secure AI-powered testing environment</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function parseConfigFile(content: string): ConfigData {
  const lines = content.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
  const blocks: string[] = [];
  const tests: string[] = [];
  let currentBlock: string | null = null;

  for (const line of lines) {
    if (line.toUpperCase().startsWith('BLOCK')) {
      currentBlock = line.replace(/^BLOCK\s*/i, '').trim();
      if (currentBlock && !blocks.includes(currentBlock)) {
        blocks.push(currentBlock);
      }
    } else if (currentBlock && line.length > 0 && !line.startsWith('#')) {
      if (!tests.includes(line)) {
        tests.push(line);
      }
    }
  }

  if (blocks.length === 0) {
    blocks.push('BlockA', 'BlockB');
  }
  if (tests.length === 0) {
    tests.push('Chain', 'Stuck-at', 'At-speed', 'MBIST');
  }

  return { vendor: 'VendorA', blocks, tests };
}
