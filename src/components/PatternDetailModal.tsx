import { motion, AnimatePresence } from 'framer-motion';
import { X, Microchip, Activity, Box, AlertTriangle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { PatternFailure } from '../data/mockData';

interface PatternDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  pattern: PatternFailure | null;
}

export default function PatternDetailModal({ isOpen, onClose, pattern }: PatternDetailModalProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!pattern) return null;

  const cardBg = isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200';
  const textMain = isDark ? 'text-white' : 'text-gray-900';
  const textSub = isDark ? 'text-slate-400' : 'text-gray-500';
  const innerCard = isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl mx-4 max-h-[80vh] flex flex-col rounded-2xl border shadow-2xl ${cardBg}`}>
            {/* Header */}
            <div className={`flex items-center justify-between p-5 border-b ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-red-500/20' : 'bg-red-50'}`}>
                  <AlertTriangle className={`w-5 h-5 ${isDark ? 'text-red-400' : 'text-red-500'}`} />
                </div>
                <div>
                  <h2 className={`text-lg font-semibold ${textMain}`}>{pattern.patternId}</h2>
                  <p className={`text-sm ${textSub}`}>Pattern Failure Details</p>
                </div>
              </div>
              <button onClick={onClose}
                className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-white hover:bg-white/10' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-3 gap-3 p-5">
              {[
                { icon: <Activity className="w-3.5 h-3.5" />, label: 'Test Type', value: pattern.testType },
                { icon: <Box className="w-3.5 h-3.5" />, label: 'Block', value: pattern.blockInfo },
                { icon: <AlertTriangle className="w-3.5 h-3.5" />, label: 'Failures', value: pattern.failureCount, highlight: true },
              ].map((item) => (
                <div key={item.label} className={`p-3 rounded-xl border ${item.highlight ? (isDark ? 'bg-red-500/10 border-red-500/20' : 'bg-red-50 border-red-200') : innerCard}`}>
                  <div className={`flex items-center gap-2 text-xs mb-1 ${item.highlight ? 'text-red-400' : textSub}`}>
                    {item.icon}
                    {item.label}
                  </div>
                  <p className={`font-medium text-sm ${item.highlight ? 'text-red-400' : textMain}`}>{item.value}</p>
                </div>
              ))}
            </div>

            {/* Failed Chips List */}
            <div className="flex-1 overflow-hidden px-5 pb-5">
              <h3 className={`text-sm font-medium mb-3 flex items-center gap-2 ${textMain}`}>
                <Microchip className={`w-4 h-4 ${textSub}`} />
                Failed Chips ({pattern.failedChips.length})
              </h3>
              <div className={`overflow-y-auto max-h-64 rounded-xl border ${innerCard}`}>
                <div className="grid grid-cols-6 gap-2 p-3">
                  {pattern.failedChips.map((chipId) => (
                    <div key={chipId} className={`px-2 py-1.5 rounded-lg text-center ${isDark ? 'bg-red-500/10 border border-red-500/20' : 'bg-red-50 border border-red-200'}`}>
                      <span className={`text-xs font-mono ${isDark ? 'text-red-300' : 'text-red-600'}`}>{chipId}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
