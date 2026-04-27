import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu, ChevronRight, ChevronDown, LayoutDashboard, FileText,
  Settings, Zap, Activity, Gauge, MemoryStick, Scan,
  LogOut, Clock, CheckCircle2,
} from 'lucide-react';
import TestUploadModal from './TestUploadModal';
import { useTheme } from '../context/ThemeContext';
import type { ConfigData, StilFileInfo, AnalysisResult, TestLogEntry } from '../data/mockData';

interface SidebarProps {
  username: string;
  vendorName: string;
  configFile: string;
  config: ConfigData;
  testLogEntries: TestLogEntry[];
  activeView: 'dashboard' | 'logs' | 'settings';
  onViewChange: (view: 'dashboard' | 'logs' | 'settings') => void;
  onLogout: () => void;
  onTestUpload: (testName: string, blockName: string, file: File) => StilFileInfo;
  onStilAnalysis: (stilInfo: StilFileInfo) => AnalysisResult;
}

const TEST_ICONS: Record<string, React.ReactNode> = {
  Chain: <Zap className="w-3.5 h-3.5 text-amber-400" />,
  'Stuck-at': <Activity className="w-3.5 h-3.5 text-blue-400" />,
  'At-speed': <Gauge className="w-3.5 h-3.5 text-emerald-400" />,
  MBIST: <MemoryStick className="w-3.5 h-3.5 text-purple-400" />,
};

export default function Sidebar({ username, vendorName, configFile, config, testLogEntries, activeView, onViewChange, onLogout, onTestUpload, onStilAnalysis }: SidebarProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [scanExpanded, setScanExpanded] = useState(true);
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [selectedTest, setSelectedTest] = useState<string | null>(null);

  const handleTestClick = (testName: string) => setSelectedTest(testName);
  const scanTests = config.tests.filter((t) => t !== 'MBIST');
  const otherTests = config.tests.filter((t) => t === 'MBIST');

  const navBtn = (view: 'dashboard' | 'logs') => (
    <button
      onClick={() => onViewChange(view)}
      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
        activeView === view
          ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/30'
          : isDark
          ? 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {view === 'dashboard' ? <LayoutDashboard className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
      {view === 'dashboard' ? 'Dashboard' : 'Test Logs'}
    </button>
  );

  return (
    <>
      <div className={`w-64 h-screen flex flex-col border-r transition-colors duration-500 ${
        isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'
      }`}>
        {/* Header */}
        <div className={`p-4 border-b transition-colors duration-500 ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-violet-500 to-cyan-500 rounded-xl blur opacity-60" />
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <h1 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>AI Test Agent</h1>
              <p className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Semiconductor Analytics</p>
            </div>
          </div>

          <div className={`mt-3 p-2.5 rounded-xl border transition-colors ${
            isDark ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-2 text-xs">
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">{configFile}</span>
            </div>
            <div className={`text-[10px] mt-1 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Vendor: {vendorName}</div>
          </div>
        </div>

        {/* Navigation */}
        <div className="p-3 space-y-1">
          {navBtn('dashboard')}
          {navBtn('logs')}
        </div>

        {/* Test Analysis Section */}
        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          <div className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
            Test Analysis
          </div>

          <div className="px-2 pb-2 space-y-0.5">
            {scanTests.length > 0 && (
              <div>
                <button
                  onClick={() => setScanExpanded(!scanExpanded)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors ${
                    isDark ? 'text-slate-300 hover:bg-white/5' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {scanExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                  <Scan className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-gray-500'}`} />
                  <span>Scan Test</span>
                </button>
                <AnimatePresence>
                  {scanExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden ml-4 border-l border-white/10">
                      {scanTests.map((testName) => (
                        <button key={testName} onClick={() => handleTestClick(testName)}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-colors ${
                            isDark ? 'text-slate-400 hover:bg-white/5 hover:text-slate-200' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                          }`}>
                          {TEST_ICONS[testName] || <Zap className="w-3.5 h-3.5 text-slate-400" />}
                          <span>{testName}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            {otherTests.map((testName) => (
              <button key={testName} onClick={() => handleTestClick(testName)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isDark ? 'text-slate-300 hover:bg-white/5' : 'text-gray-700 hover:bg-gray-100'
                }`}>
                <span className="w-3.5" />
                {TEST_ICONS[testName] || <MemoryStick className="w-3.5 h-3.5 text-purple-400" />}
                <span>{testName}</span>
              </button>
            ))}
          </div>

          {/* Test Log Entries */}
          {testLogEntries.length > 0 && (
            <div className="mt-2 px-2">
              <button onClick={() => setLogsExpanded(!logsExpanded)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors ${
                  isDark ? 'text-slate-300 hover:bg-white/5' : 'text-gray-700 hover:bg-gray-100'
                }`}>
                {logsExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                <Clock className={`w-4 h-4 ${isDark ? 'text-slate-400' : 'text-gray-500'}`} />
                <span>Uploaded Tests</span>
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300">
                  {testLogEntries.length}
                </span>
              </button>
              <AnimatePresence>
                {logsExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden ml-4 border-l border-white/10">
                    <div className="max-h-40 overflow-y-auto">
                      {testLogEntries.map((entry) => (
                        <div key={entry.id} className={`px-3 py-2 rounded-xl text-xs transition-colors ${
                          isDark ? 'text-slate-400 hover:bg-white/5' : 'text-gray-500 hover:bg-gray-100'
                        }`}>
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span className={isDark ? 'text-slate-300' : 'text-gray-700'}>{entry.testName}</span>
                            <span className="text-slate-600">·</span>
                            <span className={isDark ? 'text-slate-500' : 'text-gray-400'}>{entry.blockName}</span>
                          </div>
                          <div className={`text-[10px] mt-0.5 ml-4.5 ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                            {entry.patternCount} patterns · {entry.fileName}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Bottom: Settings + Logout */}
        <div className={`p-3 border-t space-y-1 transition-colors duration-500 ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
          <button onClick={() => onViewChange('settings')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeView === 'settings'
                ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/30'
                : isDark
                ? 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
            }`}>
            <Settings className="w-4 h-4" />
            Settings
          </button>
          
          <div className={`flex items-center gap-2 pt-2 border-t transition-colors duration-500 ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/30 to-purple-600/30 flex items-center justify-center">
              <span className="text-xs font-bold text-violet-300">{username.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-medium truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{username}</p>
              <p className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Online</p>
            </div>
            <button onClick={onLogout}
              className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:text-red-400 hover:bg-white/10' : 'text-gray-400 hover:text-red-500 hover:bg-gray-100'}`}
              title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <TestUploadModal isOpen={!!selectedTest} onClose={() => setSelectedTest(null)} testName={selectedTest || ''} blocks={config.blocks}
        onTestUpload={onTestUpload} onStilAnalysis={onStilAnalysis} />
    </>
  );
}
