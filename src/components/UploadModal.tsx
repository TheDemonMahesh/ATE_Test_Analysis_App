import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, FileText, AlertCircle, Check, ChevronDown } from 'lucide-react';

const BLOCK_OPTIONS = ['BlockA', 'BlockB'];

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File, selectedBlocks: string[]) => void;
}

export default function UploadModal({ isOpen, onClose, onUpload }: UploadModalProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [selectedBlocks, setSelectedBlocks] = useState<string[]>(['BlockA', 'BlockB']);
  const [error, setError] = useState('');
  const [showBlockDropdown, setShowBlockDropdown] = useState(false);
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

  const validateFile = (file: File): boolean => {
    const validExtensions = ['.txt', '.csv', '.json', '.xml'];
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!validExtensions.includes(ext)) {
      setError('Invalid file format. Please upload .txt, .csv, .json, or .xml');
      return false;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError('File size exceeds 50MB limit');
      return false;
    }
    setError('');
    return true;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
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

  const toggleBlock = (block: string) => {
    setSelectedBlocks((prev) =>
      prev.includes(block) ? prev.filter((b) => b !== block) : [...prev, block]
    );
  };

  const handleUpload = () => {
    if (!file) {
      setError('Please select a file');
      return;
    }
    if (selectedBlocks.length === 0) {
      setError('Please select at least one block');
      return;
    }
    onUpload(file, selectedBlocks);
    setFile(null);
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg mx-4 p-6 rounded-2xl bg-slate-900 border border-white/10 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Upload Test Log</h2>
                <p className="text-sm text-slate-400 mt-0.5">Upload final test log at Lot level</p>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                dragActive
                  ? 'border-violet-500 bg-violet-500/10'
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
              <input ref={inputRef} type="file" className="hidden" onChange={handleChange} accept=".txt,.csv,.json,.xml" />
              {file ? (
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mb-3">
                    <FileText className="w-6 h-6 text-emerald-400" />
                  </div>
                  <p className="text-white font-medium">{file.name}</p>
                  <p className="text-slate-400 text-sm mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-violet-500/20 flex items-center justify-center mb-3">
                    <Upload className="w-6 h-6 text-violet-400" />
                  </div>
                  <p className="text-white font-medium">Drop your test log here</p>
                  <p className="text-slate-400 text-sm mt-1">or click to browse (.txt, .csv, .json, .xml)</p>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <div className="mt-5">
              <label className="block text-sm font-medium text-slate-300 mb-2">Select Blocks</label>
              <div className="relative">
                <button
                  onClick={() => setShowBlockDropdown(!showBlockDropdown)}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm hover:bg-white/10 transition-colors"
                >
                  <span>{selectedBlocks.length > 0 ? selectedBlocks.join(', ') : 'Select blocks...'}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showBlockDropdown ? 'rotate-180' : ''}`} />
                </button>
                {showBlockDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-1 p-2 rounded-lg bg-slate-800 border border-white/10 shadow-xl z-10">
                    {BLOCK_OPTIONS.map((block) => (
                      <button
                        key={block}
                        onClick={() => toggleBlock(block)}
                        className="w-full flex items-center gap-2 p-2 rounded hover:bg-white/5 text-left"
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          selectedBlocks.includes(block) ? 'bg-violet-500 border-violet-500' : 'border-slate-500'
                        }`}>
                          {selectedBlocks.includes(block) && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <span className="text-sm text-slate-300">{block}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleUpload}
                className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium shadow-lg shadow-violet-500/25"
              >
                Process Log
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
