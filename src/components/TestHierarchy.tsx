import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Microchip, Zap, Activity, Gauge, MemoryStick, Box, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { Chip } from '../data/mockData';

interface TestHierarchyProps {
  chips: Chip[];
}

const TEST_ICONS: Record<string, React.ReactNode> = {
  Chain: <Zap className="w-4 h-4 text-amber-500" />,
  'Stuck-at': <Activity className="w-4 h-4 text-blue-500" />,
  'At-speed': <Gauge className="w-4 h-4 text-emerald-500" />,
  MBIST: <MemoryStick className="w-4 h-4 text-purple-500" />,
};

function PatternBadge({ status, onClick }: { status: string; onClick?: () => void }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button onClick={onClick}
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium transition-colors ${
        status === 'pass'
          ? isDark
            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
            : 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100'
          : isDark
            ? 'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25'
            : 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
      }`}>
      {status === 'pass' ? 'PASS' : 'FAIL'}
    </button>
  );
}

function PatternDetailModal({ isOpen, onClose, chip, patternId, testName, blockName }: {
  isOpen: boolean; onClose: () => void; chip: Chip; patternId: string; testName: string; blockName: string;
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!isOpen) return null;
  const pattern = chip.tests.find((t) => t.name === testName)?.blocks.find((b) => b.name === blockName)?.patterns.find((p) => p.id === patternId);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-sm mx-4 p-5 rounded-2xl border shadow-2xl ${
          isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'
        }`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Pattern Detail</h3>
          <button onClick={onClose} className={`p-1 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-white hover:bg-white/10' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'}`}>
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          {[
            { label: 'Pattern ID', value: patternId },
            { label: 'Chip', value: chip.id },
            { label: 'Test', value: testName },
            { label: 'Block', value: blockName },
          ].map((item) => (
            <div key={item.label} className={`flex justify-between items-center p-3 rounded-lg border ${
              isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'
            }`}>
              <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{item.label}</span>
              <span className={`text-sm font-mono ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.value}</span>
            </div>
          ))}
          <div className={`flex justify-between items-center p-3 rounded-lg border ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'
          }`}>
            <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Status</span>
            <PatternBadge status={pattern?.status || 'pass'} />
          </div>
          <div className={`flex justify-between items-center p-3 rounded-lg border ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'
          }`}>
            <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Chip Validity</span>
            <span className={`text-sm font-medium ${chip.status === 'valid' ? 'text-emerald-500' : 'text-red-500'}`}>
              {chip.status === 'valid' ? 'Valid' : 'Invalid'}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ChipRow({ chip, forceExpanded }: { chip: Chip; forceExpanded: boolean | null }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [expanded, setExpanded] = useState(false);
  const [expandedTests, setExpandedTests] = useState<Record<string, boolean>>({});
  const [selectedPattern, setSelectedPattern] = useState<{ patternId: string; testName: string; blockName: string } | null>(null);

  useEffect(() => {
    if (forceExpanded !== null) {
      setExpanded(forceExpanded);
      if (forceExpanded) {
        const allTests: Record<string, boolean> = {};
        chip.tests.forEach((t) => { allTests[t.name] = true; });
        setExpandedTests(allTests);
      } else {
        setExpandedTests({});
      }
    }
  }, [forceExpanded, chip]);

  const toggleTest = (testName: string) => setExpandedTests((prev) => ({ ...prev, [testName]: !prev[testName] }));

  let totalPatterns = 0, totalPass = 0, totalFail = 0;
  chip.tests.forEach((test) => {
    test.blocks.forEach((block) => {
      totalPatterns += block.patterns.length;
      block.patterns.forEach((p) => { if (p.status === 'pass') totalPass++; else totalFail++; });
    });
  });

  const isInvalid = chip.status === 'invalid';

  return (
    <div className={`border-b transition-colors ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
      <button onClick={() => setExpanded(!expanded)}
        className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
          isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50'
        }`}>
        {expanded ? <ChevronDown className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
          : <ChevronRight className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />}
        <Microchip className={`w-4 h-4 ${isInvalid ? 'text-red-400' : 'text-violet-500'}`} />
        <span className={`text-sm font-mono ${isInvalid ? (isDark ? 'text-slate-500' : 'text-gray-500') : (isDark ? 'text-white' : 'text-gray-900')}`}>{chip.id}</span>
        <span className={`ml-auto text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{totalPatterns} patterns</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-emerald-500">{totalPass}P</span>
          <span className="text-xs text-red-500">{totalFail}F</span>
        </div>
        <span className={`ml-2 text-[10px] px-2 py-0.5 rounded border ${
          isInvalid
            ? isDark ? 'bg-red-500/15 text-red-400 border-red-500/20' : 'bg-red-50 text-red-600 border-red-200'
            : isDark ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-600 border-emerald-200'
        }`}>
          {isInvalid ? 'Invalid' : 'Valid'}
        </span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            {chip.tests.map((test) => {
              const isTestExpanded = expandedTests[test.name] ?? false;
              let testPatterns = 0, testPass = 0, testFail = 0;
              test.blocks.forEach((block) => {
                testPatterns += block.patterns.length;
                block.patterns.forEach((p) => { if (p.status === 'pass') testPass++; else testFail++; });
              });

              return (
                <div key={test.name} className={`ml-8 border-l ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                  <button onClick={() => toggleTest(test.name)}
                    className={`w-full flex items-center gap-3 px-4 py-2 transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50'}`}>
                    {isTestExpanded ? <ChevronDown className={`w-3.5 h-3.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
                      : <ChevronRight className={`w-3.5 h-3.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />}
                    {TEST_ICONS[test.name]}
                    <span className={`text-xs ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>{test.name}</span>
                    <span className={`ml-auto text-[11px] ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{testPatterns} patterns</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-emerald-500">{testPass}P</span>
                      <span className="text-[11px] text-red-500">{testFail}F</span>
                    </div>
                  </button>

                  <AnimatePresence>
                    {isTestExpanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden ml-6">
                        {test.blocks.map((block) => (
                          <div key={block.name} className={`border-l ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
                            <div className="flex items-center gap-2 px-4 py-1.5">
                              <Box className={`w-3 h-3 ${isDark ? 'text-slate-600' : 'text-gray-400'}`} />
                              <span className={`text-[11px] ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>{block.name}</span>
                              <span className={`ml-auto text-[10px] ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>{block.patterns.length} patterns</span>
                            </div>
                            <div className="px-4 pb-2 flex flex-wrap gap-1">
                              {block.patterns.map((p) => (
                                <PatternBadge key={p.id} status={p.status}
                                  onClick={() => setSelectedPattern({ patternId: p.id, testName: test.name, blockName: block.name })} />
                              ))}
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {selectedPattern && (
        <PatternDetailModal isOpen={!!selectedPattern} onClose={() => setSelectedPattern(null)} chip={chip}
          patternId={selectedPattern.patternId} testName={selectedPattern.testName} blockName={selectedPattern.blockName} />
      )}
    </div>
  );
}

export default function TestHierarchy({ chips }: TestHierarchyProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [expandAllState, setExpandAllState] = useState<boolean | null>(null);

  return (
    <div className={`rounded-2xl border overflow-hidden transition-colors duration-500 ${
      isDark ? 'bg-slate-800/80 border-white/10' : 'bg-white border-gray-200'
    }`}>
      <div className={`flex items-center justify-between px-5 py-4 border-b transition-colors ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
        <div>
          <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Test Hierarchy</h3>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>Chip → Test → Block structure</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setExpandAllState(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              isDark ? 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10' : 'bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200'
            }`}>Expand All</button>
          <button onClick={() => setExpandAllState(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              isDark ? 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10' : 'bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200'
            }`}>Collapse All</button>
        </div>
      </div>
      <div className="max-h-[500px] overflow-y-auto">
        {chips.map((chip) => <ChipRow key={chip.id} chip={chip} forceExpanded={expandAllState} />)}
      </div>
    </div>
  );
}
