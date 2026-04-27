import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, FileText, AlertCircle, Box, Sparkles, CheckCircle2, Layers, Link2, Cpu } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { StilFileInfo, AnalysisResult } from '../data/mockData';

interface TestUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  testName: string;
  blocks: string[];
  onTestUpload: (testName: string, blockName: string, file: File) => StilFileInfo;
  onStilAnalysis: (stilInfo: StilFileInfo) => AnalysisResult;
}

export default function TestUploadModal({ isOpen, onClose, testName, blocks, onTestUpload, onStilAnalysis }: TestUploadModalProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<string>(blocks[0] || '');
  const [error, setError] = useState('');
  const [stilInfo, setStilInfo] = useState<StilFileInfo | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const validateFile = (f: File): boolean => {
    const validExtensions = ['.stil', '.txt', '.pat', '.wgl'];
    const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase();
    if (!validExtensions.includes(ext)) { setError('Invalid file format. Please upload .stil, .txt, .pat, or .wgl'); return false; }
    if (f.size > 100 * 1024 * 1024) { setError('File size exceeds 100MB limit'); return false; }
    setError(''); return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const f = e.dataTransfer.files[0];
      if (validateFile(f)) { setFile(f); setStilInfo(null); setAnalysisResult(null); }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      if (validateFile(f)) { setFile(f); setStilInfo(null); setAnalysisResult(null); }
    }
  };

  const handleProcess = () => {
    if (!file) { setError('Please select a test file'); return; }
    if (!selectedBlock) { setError('Please select a block'); return; }
    const info = onTestUpload(testName, selectedBlock, file);
    setStilInfo(info); setError('');
  };

  const handleAnalysis = () => {
    if (!stilInfo) return;
    const result = onStilAnalysis(stilInfo);
    setAnalysisResult(result);
  };

  const handleClose = () => {
    setFile(null); setError(''); setStilInfo(null); setAnalysisResult(null); setSelectedBlock(blocks[0] || ''); onClose();
  };

  const modalBg = isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200';
  const textMain = isDark ? 'text-white' : 'text-gray-900';
  const textSub = isDark ? 'text-slate-400' : 'text-gray-500';
  const dropZone = dragActive
    ? (isDark ? 'border-cyan-500 bg-cyan-500/10' : 'border-violet-500 bg-violet-50')
    : file
      ? (isDark ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-emerald-300 bg-emerald-50')
      : (isDark ? 'border-white/20 hover:border-white/40 bg-white/5' : 'border-gray-300 hover:border-gray-400 bg-gray-50');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={handleClose}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto rounded-2xl border shadow-2xl ${modalBg}`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className={`text-lg font-semibold ${textMain}`}>Upload Test File</h2>
                  <p className={`text-sm ${textSub}`}>{testName} — Select block and upload .stil</p>
                </div>
                <button onClick={handleClose}
                  className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-white hover:bg-white/10' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'}`}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Block Selection */}
              <div className="mb-5">
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Select Block</label>
                <div className="grid grid-cols-2 gap-2">
                  {blocks.map((block) => (
                    <button key={block} onClick={() => { setSelectedBlock(block); setStilInfo(null); setAnalysisResult(null); }}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                        selectedBlock === block
                          ? isDark ? 'bg-violet-500/20 border-violet-500/50 text-violet-300' : 'bg-violet-50 border-violet-300 text-violet-700'
                          : isDark ? 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}>
                      <Box className="w-4 h-4" />
                      <span className="text-sm font-medium">{block}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* File Drop Zone */}
              {!stilInfo && (
                <div className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${dropZone}`}
                  onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                  onClick={() => inputRef.current?.click()}>
                  <input ref={inputRef} type="file" className="hidden" onChange={handleChange} accept=".stil,.txt,.pat,.wgl" />
                  {file ? (
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
                        <FileText className={`w-5 h-5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                      </div>
                      <p className={`font-medium text-sm ${textMain}`}>{file.name}</p>
                      <p className={`text-xs mt-0.5 ${textSub}`}>{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${isDark ? 'bg-violet-500/20' : 'bg-violet-100'}`}>
                        <Upload className={`w-5 h-5 ${isDark ? 'text-violet-400' : 'text-violet-600'}`} />
                      </div>
                      <p className={`font-medium text-sm ${textMain}`}>Drop Test.stil here</p>
                      <p className={`text-xs mt-0.5 ${textSub}`}>or click to browse (.stil, .txt, .pat)</p>
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="mt-3 flex items-center gap-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              {/* STIL Info Display */}
              {stilInfo && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`mt-4 p-4 rounded-xl border ${isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200'}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className={`w-4 h-4 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                    <span className={`text-sm font-medium ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>STIL File Parsed</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { icon: <Layers className="w-4 h-4 text-violet-400" />, value: stilInfo.patternCount, label: 'Patterns' },
                      { icon: <Link2 className="w-4 h-4 text-blue-400" />, value: stilInfo.chainCount, label: 'Chains' },
                      { icon: <Cpu className="w-4 h-4 text-amber-400" />, value: stilInfo.flopCount, label: 'Flops' },
                    ].map((s) => (
                      <div key={s.label} className={`p-2 rounded-lg text-center border ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'}`}>
                        <div className="flex justify-center mb-1">{s.icon}</div>
                        <p className={`text-lg font-bold ${textMain}`}>{s.value}</p>
                        <p className={`text-[10px] ${textSub}`}>{s.label}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Analysis Result */}
              {analysisResult && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`mt-4 p-4 rounded-xl border ${
                    analysisResult.atRiskPatterns.length > 0
                      ? (isDark ? 'bg-red-500/5 border-red-500/20' : 'bg-red-50 border-red-200')
                      : (isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')
                  }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className={`w-4 h-4 ${analysisResult.atRiskPatterns.length > 0 ? 'text-red-400' : 'text-emerald-500'}`} />
                    <span className={`text-sm font-medium ${analysisResult.atRiskPatterns.length > 0 ? (isDark ? 'text-red-400' : 'text-red-700') : (isDark ? 'text-emerald-400' : 'text-emerald-700')}`}>
                      AI Model Analysis
                    </span>
                  </div>
                  <p className={`text-xs mb-2 ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>{analysisResult.reason}</p>
                  <p className={`text-xs rounded-lg p-2 border ${isDark ? 'text-violet-300 bg-violet-500/10 border-violet-500/20' : 'text-violet-700 bg-violet-50 border-violet-200'}`}>
                    {analysisResult.suggestion}
                  </p>
                  {analysisResult.atRiskPatterns.length > 0 && (
                    <div className="mt-2">
                      <p className={`text-[10px] mb-1 ${textSub}`}>At-risk patterns ({analysisResult.atRiskPatterns.length}):</p>
                      <div className="flex flex-wrap gap-1">
                        {analysisResult.atRiskPatterns.map((p) => (
                          <span key={p} className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                            isDark ? 'bg-red-500/10 border-red-500/20 text-red-300' : 'bg-red-100 border-red-200 text-red-700'
                          }`}>{p}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="mt-5 flex gap-3">
                <button onClick={handleClose}
                  className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                    isDark ? 'border-white/10 text-slate-300 hover:bg-white/5' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}>Close</button>
                {!stilInfo ? (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleProcess} disabled={!file || !selectedBlock}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium shadow-lg shadow-violet-500/30 disabled:opacity-50">
                    Parse STIL File
                  </motion.button>
                ) : !analysisResult ? (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleAnalysis}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm font-medium shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Model Analysis
                  </motion.button>
                ) : null}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
