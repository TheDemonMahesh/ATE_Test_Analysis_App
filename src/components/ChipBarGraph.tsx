import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { Chip } from '../data/mockData';
import { getChipPassFail } from '../data/mockData';

interface ChipBarGraphProps {
  chips: Chip[];
}

const PAGE_SIZE = 50;

export default function ChipBarGraph({ chips }: ChipBarGraphProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState<'all' | 'valid' | 'invalid'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allData = useMemo(() => getChipPassFail(chips), [chips]);
  const filteredData = useMemo(() => {
    let data = allData;
    if (filter !== 'all') data = data.filter((d) => d.status === filter);
    if (searchQuery) data = data.filter((d) => d.chipId.toLowerCase().includes(searchQuery.toLowerCase()));
    return data;
  }, [allData, filter, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / PAGE_SIZE);
  const pageData = filteredData.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`rounded-xl p-3 shadow-2xl border ${
          isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'
        }`}>
          <p className={`font-medium text-sm mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{label}</p>
          <p className="text-emerald-400 text-xs">Pass: {payload[0]?.value || 0}</p>
          <p className="text-red-400 text-xs">Fail: {payload[1]?.value || 0}</p>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
            Total: {(payload[0]?.value || 0) + (payload[1]?.value || 0)}
          </p>
        </div>
      );
    }
    return null;
  };

  const inputClass = isDark
    ? 'bg-white/5 border-white/10 text-white placeholder-slate-500 focus:ring-violet-500/50'
    : 'bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-400 focus:ring-violet-500/50';

  return (
    <div className={`rounded-2xl p-5 border transition-colors duration-500 ${
      isDark ? 'bg-slate-800/80 border-white/10' : 'bg-white border-gray-200'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Pattern Results by Chip</h3>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Stacked Pass/Fail per Chip ID</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
            <input type="text" placeholder="Search chip..." value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
              className={`pl-8 pr-3 py-1.5 rounded-lg text-xs focus:outline-none focus:ring-1 w-36 ${inputClass}`} />
          </div>
          <div className={`flex items-center gap-1 rounded-lg border p-0.5 ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-gray-100 border-gray-200'
          }`}>
            {(['all', 'valid', 'invalid'] as const).map((f) => (
              <button key={f} onClick={() => { setFilter(f); setPage(0); }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors capitalize ${
                  filter === f ? 'bg-violet-500 text-white' : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-gray-500 hover:text-gray-900'
                }`}>
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={pageData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.05)' : '#e5e7eb'} />
            <XAxis dataKey="chipId" tick={{ fill: isDark ? '#94a3b8' : '#6b7280', fontSize: 10 }} angle={-45} textAnchor="end" height={60} interval={0} />
            <YAxis tick={{ fill: isDark ? '#94a3b8' : '#6b7280', fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="pass" stackId="a" radius={[0, 0, 0, 0]}>
              {pageData.map((entry, index) => (
                <Cell key={`cell-pass-${index}`} fill={entry.status === 'invalid' ? (isDark ? '#475569' : '#9ca3af') : '#10b981'} />
              ))}
            </Bar>
            <Bar dataKey="fail" stackId="a" radius={[2, 2, 0, 0]}>
              {pageData.map((entry, index) => (
                <Cell key={`cell-fail-${index}`} fill={entry.status === 'invalid' ? (isDark ? '#334155' : '#6b7280') : '#ef4444'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-4">
          <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}
            className={`p-1.5 rounded-lg border transition-colors disabled:opacity-30 ${
              isDark ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white' : 'bg-gray-100 border-gray-200 text-gray-500 hover:text-gray-900'
            }`}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
            Page {page + 1} of {totalPages} ({filteredData.length} chips)
          </span>
          <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
            className={`p-1.5 rounded-lg border transition-colors disabled:opacity-30 ${
              isDark ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white' : 'bg-gray-100 border-gray-200 text-gray-500 hover:text-gray-900'
            }`}>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-center gap-4 mt-3">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-emerald-500" />
          <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Pass</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-500" />
          <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Fail</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-3 h-3 rounded-sm ${isDark ? 'bg-slate-600' : 'bg-gray-400'}`} />
          <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Invalid</span>
        </div>
      </div>
    </div>
  );
}
