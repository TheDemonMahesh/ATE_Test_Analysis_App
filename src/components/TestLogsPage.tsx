import { motion } from 'framer-motion';
import { FileText, Clock, CheckCircle2, Layers, Link2, Cpu } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { LotData } from '../data/mockData';

interface TestLogsPageProps {
  lotData: LotData;
}

export default function TestLogsPage({ lotData }: TestLogsPageProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const entries = lotData.testLogEntries;

  const formatTime = (date: Date) => {
    return date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const textMain = isDark ? 'text-white' : 'text-gray-900';
  const textSub = isDark ? 'text-slate-400' : 'text-gray-500';
  const cardBg = isDark ? 'bg-slate-800/80 border-white/10' : 'bg-white border-gray-200';

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className={`text-xl font-semibold ${textMain}`}>Test Logs</h2>
        <p className={`text-sm mt-1 ${textSub}`}>Uploaded test files for {lotData.reportId}</p>
      </div>

      {entries.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className={`p-8 rounded-2xl border text-center shadow-sm ${cardBg}`}>
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
            <FileText className={`w-8 h-8 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
          </div>
          <h3 className={`font-semibold text-lg mb-2 ${textMain}`}>No Test Logs Yet</h3>
          <p className={`text-sm max-w-md mx-auto ${textSub}`}>
            Upload test files from the sidebar to see them listed here with timestamps and details.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, index) => (
            <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
              className={`p-4 rounded-2xl border shadow-sm hover:shadow-md transition-all ${cardBg}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-violet-500/10' : 'bg-violet-50'}`}>
                    <FileText className={`w-5 h-5 ${isDark ? 'text-violet-400' : 'text-violet-500'}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${textMain}`}>{entry.testName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-white/10 text-slate-300' : 'bg-gray-100 text-gray-600'}`}>{entry.blockName}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        entry.status === 'processed'
                          ? isDark ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                          : isDark ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-red-50 text-red-600 border-red-200'
                      }`}>
                        {entry.status === 'processed' ? (
                          <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Processed</span>
                        ) : entry.status}
                      </span>
                    </div>
                    <div className={`flex items-center gap-1 mt-1 text-xs ${textSub}`}>
                      <Clock className="w-3 h-3" />
                      {formatTime(entry.timestamp)}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-mono ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{entry.fileName}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t transition-colors ${isDark ? 'border-white/5' : 'border-gray-100'}">
                {[
                  { icon: <Layers className="w-4 h-4 text-violet-400" />, value: entry.patternCount, label: 'Patterns' },
                  { icon: <Link2 className="w-4 h-4 text-blue-400" />, value: entry.chainCount, label: 'Chains' },
                  { icon: <Cpu className="w-4 h-4 text-amber-400" />, value: entry.flopCount, label: 'Flops' },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center gap-2">
                    {stat.icon}
                    <div>
                      <p className={`text-lg font-bold ${textMain}`}>{stat.value}</p>
                      <p className={`text-[10px] ${textSub}`}>{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {entries.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className={`mt-6 p-4 rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'}`}>
          <h3 className={`text-sm font-semibold mb-3 ${textMain}`}>Summary</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: entries.length, label: 'Total Uploads', color: 'text-gray-900' },
              { value: entries.reduce((sum, e) => sum + e.patternCount, 0), label: 'Total Patterns', color: 'text-violet-500' },
              { value: entries.reduce((sum, e) => sum + e.chainCount, 0), label: 'Total Chains', color: 'text-blue-500' },
              { value: entries.reduce((sum, e) => sum + e.flopCount, 0), label: 'Total Flops', color: 'text-amber-500' },
            ].map((s) => (
              <div key={s.label}>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className={`text-xs ${textSub}`}>{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
