import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, FileText, AlertCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface TestLogUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (fileName: string) => void;
}

export default function TestLogUploadModal({ isOpen, onClose, onUpload }: TestLogUploadModalProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const validateFile = (f: File): boolean => {
    const validExtensions = ['.txt', '.csv', '.log', '.json'];
    const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase();
    if (!validExtensions.includes(ext)) { setError('Invalid file format. Please upload .txt, .csv, .log, or .json'); return false; }
    if (f.size > 100 * 1024 * 1024) { setError('File size exceeds 100MB limit'); return false; }
    setError(''); return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const f = e.dataTransfer.files[0];
      if (validateFile(f)) setFile(f);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      if (validateFile(f)) setFile(f);
    }
  };

  const handleUpload = () => {
    if (!file) { setError('Please select a test log file'); return; }
    onUpload(file.name);
    setFile(null); setError(''); onClose();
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg mx-4 p-6 rounded-2xl border shadow-2xl ${modalBg}`}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className={`text-lg font-semibold ${textMain}`}>Upload Test Log File</h2>
                <p className={`text-sm ${textSub}`}>Upload the overall test log with chip test results</p>
              </div>
              <button onClick={onClose}
                className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-white hover:bg-white/10' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className={`mb-4 p-3 rounded-xl border ${isDark ? 'bg-violet-500/10 border-violet-500/20' : 'bg-violet-50 border-violet-200'}`}>
              <p className={`text-xs font-medium ${isDark ? 'text-violet-300' : 'text-violet-700'}`}>Expected file: TestReport1.log</p>
              <p className={`text-[11px] mt-0.5 ${isDark ? 'text-violet-400/70' : 'text-violet-500'}`}>Upload the test log containing chip test results</p>
            </div>

            <div className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${dropZone}`}
              onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}>
              <input ref={inputRef} type="file" className="hidden" onChange={handleChange} accept=".txt,.csv,.log,.json" />
              {file ? (
                <div className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
                    <FileText className={`w-6 h-6 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                  </div>
                  <p className={`font-medium ${textMain}`}>{file.name}</p>
                  <p className={`text-sm mt-1 ${textSub}`}>{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${isDark ? 'bg-violet-500/20' : 'bg-violet-100'}`}>
                    <Upload className={`w-6 h-6 ${isDark ? 'text-violet-400' : 'text-violet-600'}`} />
                  </div>
                  <p className={`font-medium ${textMain}`}>Drop TestReport1.log here</p>
                  <p className={`text-sm mt-1 ${textSub}`}>or click to browse (.txt, .csv, .log, .json)</p>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button onClick={onClose}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
                  isDark ? 'border-white/10 text-slate-300 hover:bg-white/5' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}>Cancel</button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleUpload}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium shadow-lg shadow-violet-500/30">
                Process Test Log
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
