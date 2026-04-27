import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { Chip, PatternFailure } from '../data/mockData';
import { getPatternFailures } from '../data/mockData';
import PatternDetailModal from './PatternDetailModal';

interface PatternFailureGraphProps {
  chips: Chip[];
}

export default function PatternFailureGraph({ chips }: PatternFailureGraphProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [selectedPattern, setSelectedPattern] = useState<PatternFailure | null>(null);
  const failures = useMemo(() => getPatternFailures(chips), [chips]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as PatternFailure;
      return (
        <div className={`rounded-xl p-3 shadow-2xl border max-w-xs ${
          isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'
        }`}>
          <p className={`font-medium text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{data.patternId}</p>
          <p className="text-red-400 text-xs mt-1">Failures: {data.failureCount}</p>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Test: {data.testType}</p>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Block: {data.blockInfo}</p>
          <p className="text-violet-400 text-[11px] mt-1.5">Click for details</p>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <div className={`rounded-2xl p-5 border transition-colors duration-500 ${
        isDark ? 'bg-slate-800/80 border-white/10' : 'bg-white border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Pattern Failure Analysis</h3>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Failure count across chips by Pattern ID</p>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
            isDark ? 'bg-red-500/10 border-red-500/20' : 'bg-red-50 border-red-200'
          }`}>
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            <span className={`text-xs font-medium ${isDark ? 'text-red-400' : 'text-red-600'}`}>{failures.length} patterns failed</span>
          </div>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={failures} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.05)' : '#e5e7eb'} />
              <XAxis dataKey="patternId" tick={{ fill: isDark ? '#94a3b8' : '#6b7280', fontSize: 9 }} angle={-45} textAnchor="end" height={50} interval={2} />
              <YAxis tick={{ fill: isDark ? '#94a3b8' : '#6b7280', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="failureCount" radius={[3, 3, 0, 0]} cursor="pointer" onClick={(data: any) => setSelectedPattern(data)}>
                {failures.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={`rgba(239, 68, 68, ${0.4 + (index / failures.length) * 0.6})`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-center gap-4 mt-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-red-500" />
            <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Failure Count</span>
          </div>
        </div>
      </div>

      <PatternDetailModal isOpen={!!selectedPattern} onClose={() => setSelectedPattern(null)} pattern={selectedPattern} />
    </>
  );
}
