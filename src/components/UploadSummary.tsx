import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Layers, Cpu, Link2, CheckCircle2, XCircle, ChevronDown, Send, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { LotData } from '../data/mockData';
import { getChipStats } from '../data/mockData';

interface UploadSummaryProps {
  lotData: LotData;
  testLogFileName: string;
  onSendToAI: () => void;
}

export default function UploadSummary({ lotData, testLogFileName, onSendToAI }: UploadSummaryProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [expanded, setExpanded] = useState(true);
  const [hierarchyExpanded, setHierarchyExpanded] = useState(true);
  const [sentToAI, setSentToAI] = useState(false);
  const stats = getChipStats(lotData.chips);
  const displayFileName = testLogFileName || 'TestReport1.log';

  const handleSendToAI = () => {
    setSentToAI(true);
    onSendToAI();
  };

  const cardBg = isDark ? 'bg-white/5 border-white/10' : 'bg-white/60 border-gray-200';
  const textMain = isDark ? 'text-white' : 'text-gray-900';
  const textSub = isDark ? 'text-slate-400' : 'text-gray-500';
  const textMuted = isDark ? 'text-slate-500' : 'text-gray-400';

  return (
    <AnimatePresence>
      {expanded && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`mb-6 rounded-2xl border p-5 transition-colors duration-500 ${
            isDark
              ? 'bg-gradient-to-r from-violet-500/10 via-purple-500/10 to-indigo-500/10 border-violet-500/20'
              : 'bg-gradient-to-r from-violet-500/5 via-purple-500/5 to-indigo-500/5 border-violet-500/20'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-violet-500/20' : 'bg-violet-100'}`}>
                <FileText className={`w-5 h-5 ${isDark ? 'text-violet-400' : 'text-violet-600'}`} />
              </div>
              <div>
                <h3 className={`font-semibold text-sm ${textMain}`}>Upload Complete</h3>
                <p className={`text-xs ${textSub}`}>{displayFileName} processed successfully</p>
              </div>
            </div>
            <button onClick={() => setExpanded(false)}
              className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-white hover:bg-white/10' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'}`}>
              <XCircle className="w-4 h-4" />
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            {[
              { icon: <Layers className="w-3.5 h-3.5" />, label: 'Patterns', value: lotData.totalPatterns },
              { icon: <Cpu className="w-3.5 h-3.5" />, label: 'Flops', value: lotData.totalFlops.toLocaleString() },
              { icon: <Link2 className="w-3.5 h-3.5" />, label: 'Chains', value: lotData.totalChains },
              { icon: <CheckCircle2 className="w-3.5 h-3.5" />, label: 'Valid Chips', value: stats.valid, color: 'text-emerald-500' },
            ].map((stat) => (
              <div key={stat.label} className={`p-3 rounded-xl border ${cardBg}`}>
                <div className={`flex items-center gap-2 text-xs mb-1 ${textSub}`}>
                  {stat.icon}
                  {stat.label}
                </div>
                <p className={`font-bold text-lg ${stat.color || textMain}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Hierarchy Preview */}
          <div className={`p-3 rounded-xl border mb-4 ${cardBg}`}>
            <button onClick={() => setHierarchyExpanded(!hierarchyExpanded)}
              className={`flex items-center gap-2 text-xs mb-2 ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${!hierarchyExpanded ? '-rotate-90' : ''}`} />
              Chip Hierarchy Preview
            </button>
            {hierarchyExpanded && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full bg-violet-500" />
                  <span className={textSub}>Report:</span>
                  <span className={`font-mono ${textMain}`}>{lotData.reportId}</span>
                </div>
                <div className="ml-4 flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className={textSub}>Chips:</span>
                  <span className={textMain}>{stats.total} total</span>
                  <span className="text-emerald-500">({stats.valid} valid</span>
                  <span className={textMuted}>/</span>
                  <span className="text-red-500">{stats.invalid} invalid)</span>
                </div>
                <div className="ml-8 flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span className={textSub}>Tests:</span>
                  <span className={textMain}>{lotData.config.tests.join(', ')}</span>
                </div>
                <div className="ml-12 flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className={textSub}>Blocks:</span>
                  <span className={textMain}>{lotData.config.blocks.join(', ')}</span>
                </div>
              </div>
            )}
          </div>

          {/* Send to AI */}
          {!sentToAI ? (
            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={handleSendToAI}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-shadow">
              <Sparkles className="w-4 h-4" />
              Send Data to AI Model
              <Send className="w-4 h-4" />
            </motion.button>
          ) : (
            <div className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium ${
              isDark ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600'
            }`}>
              <CheckCircle2 className="w-4 h-4" />
              Data sent to AI Analysis Agent
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
