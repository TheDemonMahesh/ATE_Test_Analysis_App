import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu, CheckCircle2, XCircle, Layers, TrendingUp, Upload, Bot,
  Zap, Activity, Gauge, MemoryStick, Sun, Moon,
} from 'lucide-react';
import Sidebar from './Sidebar';
import ChipBarGraph from './ChipBarGraph';
import PatternFailureGraph from './PatternFailureGraph';
import TestHierarchy from './TestHierarchy';
import AIChatPanel from './AIChatPanel';
import UploadSummary from './UploadSummary';
import TestLogsPage from './TestLogsPage';
import TestLogUploadModal from './TestLogUploadModal';
import { useTheme } from '../context/ThemeContext';
import type { LotData, ConfigData, StilFileInfo, AnalysisResult } from '../data/mockData';
import { getChipStats } from '../data/mockData';

interface DashboardProps {
  username: string;
  vendorName: string;
  configFile: string;
  lotData: LotData;
  config: ConfigData;
  testLogFileName: string;
  analysisResults: AnalysisResult[];
  onLogout: () => void;
  onTestLogUpload: (fileName: string) => void;
  onTestUpload: (testName: string, blockName: string, file: File) => StilFileInfo;
  onStilAnalysis: (stilInfo: StilFileInfo) => AnalysisResult;
}

function Card3D({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={`relative group ${className}`}
    >
      {/* 3D shadow layer */}
      <div className={`absolute -inset-0.5 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
        isDark ? 'bg-gradient-to-r from-violet-500/30 via-cyan-500/20 to-purple-500/30' : 'bg-gradient-to-r from-violet-400/20 via-cyan-400/15 to-purple-400/20'
      }`} />
      {/* Card body */}
      <div className={`relative rounded-xl overflow-hidden transition-all duration-300 group-hover:translate-y-[-2px] ${
        isDark
          ? 'bg-slate-800/80 border border-white/10 shadow-lg shadow-black/40 group-hover:shadow-xl group-hover:shadow-violet-500/10 group-hover:border-violet-500/30'
          : 'bg-white border border-gray-200 shadow-md shadow-gray-200/50 group-hover:shadow-xl group-hover:shadow-violet-200/40 group-hover:border-violet-300/50'
      }`}>
        {children}
      </div>
    </motion.div>
  );
}

function StatCard({ value, label, sub, icon, color, delay }: {
  value: number; label: string; sub: string; icon: React.ReactNode; color: string; delay: number;
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const colorMap: Record<string, { bg: string; text: string; subText: string; glow: string; iconBg: string }> = {
    violet: {
      bg: isDark ? 'bg-violet-500/10' : 'bg-violet-50',
      text: isDark ? 'text-violet-300' : 'text-violet-600',
      subText: isDark ? 'text-violet-400/70' : 'text-violet-500',
      glow: 'shadow-violet-500/20',
      iconBg: isDark ? 'bg-violet-500/20 text-violet-400' : 'bg-violet-100 text-violet-600',
    },
    emerald: {
      bg: isDark ? 'bg-emerald-500/10' : 'bg-emerald-50',
      text: isDark ? 'text-emerald-300' : 'text-emerald-600',
      subText: isDark ? 'text-emerald-400/70' : 'text-emerald-500',
      glow: 'shadow-emerald-500/20',
      iconBg: isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600',
    },
    red: {
      bg: isDark ? 'bg-red-500/10' : 'bg-red-50',
      text: isDark ? 'text-red-300' : 'text-red-600',
      subText: isDark ? 'text-red-400/70' : 'text-red-500',
      glow: 'shadow-red-500/20',
      iconBg: isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-600',
    },
    blue: {
      bg: isDark ? 'bg-blue-500/10' : 'bg-blue-50',
      text: isDark ? 'text-blue-300' : 'text-blue-600',
      subText: isDark ? 'text-blue-400/70' : 'text-blue-500',
      glow: 'shadow-blue-500/20',
      iconBg: isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600',
    },
    amber: {
      bg: isDark ? 'bg-amber-500/10' : 'bg-amber-50',
      text: isDark ? 'text-amber-300' : 'text-amber-600',
      subText: isDark ? 'text-amber-400/70' : 'text-amber-500',
      glow: 'shadow-amber-500/20',
      iconBg: isDark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-600',
    },
  };
  const c = colorMap[color] || colorMap.violet;

  return (
    <Card3D delay={delay}>
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-11 h-11 rounded-xl ${c.iconBg} flex items-center justify-center shadow-sm`}>
            {icon}
          </div>
          {color === 'emerald' && label === 'Passed' && (
            <TrendingUp className={`w-4 h-4 ${isDark ? 'text-emerald-400' : 'text-emerald-500'}`} />
          )}
        </div>
        <motion.p
          className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: delay + 0.2, type: 'spring' }}
        >
          {value.toLocaleString()}
        </motion.p>
        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{label}</p>
        <p className={`text-[11px] mt-1 font-medium ${c.subText}`}>{sub}</p>
      </div>
    </Card3D>
  );
}

function TestTypeCard({ test, delay, lotData }: { test: { name: string; icon: React.ReactNode; color: string; bg: string }; delay: number; lotData: LotData }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const testChips = lotData.chips.filter(c => c.status === 'valid');
  let testPass = 0, testFail = 0;
  testChips.forEach(chip => {
    const t = chip.tests.find(t => t.name === test.name);
    if (t) {
      t.blocks.forEach(b => {
        b.patterns.forEach(p => {
          if (p.status === 'pass') testPass++;
          else testFail++;
        });
      });
    }
  });
  const total = testPass + testFail;
  const rate = total > 0 ? ((testPass / total) * 100).toFixed(1) : '0';

  const darkBgMap: Record<string, string> = {
    'bg-amber-50': 'bg-amber-500/10',
    'bg-blue-50': 'bg-blue-500/10',
    'bg-emerald-50': 'bg-emerald-500/10',
    'bg-purple-50': 'bg-purple-500/10',
  };

  const darkTextMap: Record<string, string> = {
    'text-amber-500': 'text-amber-400',
    'text-blue-500': 'text-blue-400',
    'text-emerald-500': 'text-emerald-400',
    'text-purple-500': 'text-purple-400',
  };

  return (
    <Card3D delay={delay}>
      <div className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl ${isDark ? darkBgMap[test.bg] || test.bg : test.bg} flex items-center justify-center`}>
            <span className={isDark ? darkTextMap[test.color] || test.color : test.color}>{test.icon}</span>
          </div>
          <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{test.name}</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{rate}%</span>
          <span className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>pass rate</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[11px] text-emerald-500 font-medium">{testPass}P</span>
          <span className={`text-[10px] ${isDark ? 'text-slate-600' : 'text-gray-300'}`}>|</span>
          <span className="text-[11px] text-red-500 font-medium">{testFail}F</span>
        </div>
      </div>
    </Card3D>
  );
}

export default function Dashboard({ username, vendorName, configFile, lotData, config, testLogFileName, analysisResults, onLogout, onTestLogUpload, onTestUpload, onStilAnalysis }: DashboardProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const [showAIChat, setShowAIChat] = useState(true);
  const [sentToAI, setSentToAI] = useState(false);
  const [showTestLogModal, setShowTestLogModal] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'logs' | 'settings'>('dashboard');

  const hasTestLog = lotData.chips.length > 0;
  const stats = useMemo(() => getChipStats(lotData.chips), [lotData]);
  const accuracy = stats.totalPatterns > 0
    ? ((stats.passedPatterns / stats.totalPatterns) * 100).toFixed(1)
    : '0';

  const metricCards = [
    { label: 'Total Chips', value: stats.total, sub: 'from log', icon: <Cpu className="w-5 h-5" />, color: 'violet' },
    { label: 'Valid', value: stats.valid, sub: hasTestLog ? `${((stats.valid / Math.max(stats.total, 1)) * 100).toFixed(1)}%` : '-', icon: <CheckCircle2 className="w-5 h-5" />, color: 'emerald' },
    { label: 'Invalid', value: stats.invalid, sub: hasTestLog ? `${((stats.invalid / Math.max(stats.total, 1)) * 100).toFixed(1)}%` : '-', icon: <XCircle className="w-5 h-5" />, color: 'red' },
    { label: 'Total Patterns', value: stats.totalPatterns, sub: 'Test Patterns', icon: <Layers className="w-5 h-5" />, color: 'blue' },
    { label: 'Passed', value: stats.passedPatterns, sub: hasTestLog ? `${((stats.passedPatterns / Math.max(stats.totalPatterns, 1)) * 100).toFixed(1)}%` : '-', icon: <CheckCircle2 className="w-5 h-5" />, color: 'emerald' },
    { label: 'Failed', value: stats.failedPatterns, sub: hasTestLog ? `${((stats.failedPatterns / Math.max(stats.totalPatterns, 1)) * 100).toFixed(1)}%` : '-', icon: <XCircle className="w-5 h-5" />, color: 'red' },
  ];

  const handleSendToAI = () => setSentToAI(true);

  const bgClass = isDark ? 'bg-slate-950' : 'bg-gray-50';
  const topBarClass = isDark ? 'bg-slate-900/90 border-white/10' : 'bg-white border-gray-200';
  const textClass = isDark ? 'text-white' : 'text-gray-900';
  const subTextClass = isDark ? 'text-slate-400' : 'text-gray-500';

  return (
    <div className={`flex h-screen ${bgClass} transition-colors duration-500`}>
      <Sidebar
        username={username}
        vendorName={vendorName}
        configFile={configFile}
        config={config}
        testLogEntries={lotData.testLogEntries}
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={onLogout}
        onTestUpload={onTestUpload}
        onStilAnalysis={onStilAnalysis}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className={`flex items-center justify-between px-6 py-4 border-b relative overflow-hidden transition-colors duration-500 ${topBarClass}`}>
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 via-cyan-400 to-purple-500" />
          
          <div>
            <h1 className={`text-lg font-semibold ${textClass}`}>
              {activeView === 'dashboard' && 'Dashboard'}
              {activeView === 'logs' && 'Test Logs'}
              {activeView === 'settings' && 'Settings'}
            </h1>
            <p className={`text-xs ${subTextClass}`}>{lotData.reportId}</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl transition-all ${
                isDark
                  ? 'bg-slate-800 border border-white/10 text-amber-400 hover:bg-slate-700'
                  : 'bg-gray-100 border border-gray-200 text-amber-600 hover:bg-gray-200'
              }`}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${
              isDark ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200'
            }`}>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-emerald-500 font-medium">ATE Connected</span>
            </div>
            {activeView === 'dashboard' && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowTestLogModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 transition-shadow"
              >
                <Upload className="w-4 h-4" />
                {hasTestLog ? 'Re-upload Test Log' : 'Upload Test Log'}
              </motion.button>
            )}
            {!showAIChat && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAIChat(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-medium shadow-lg shadow-violet-500/30"
              >
                <Bot className="w-4 h-4" />
                AI Agent
              </motion.button>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Dashboard View */}
          {activeView === 'dashboard' && (
            <div className="p-6">
              {!hasTestLog && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mb-6 p-8 rounded-2xl text-center shadow-lg relative overflow-hidden ${
                    isDark ? 'bg-slate-800/80 border border-white/10' : 'bg-white border border-gray-200'
                  }`}
                >
                  <div className={`absolute inset-0 ${isDark ? 'bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10' : 'bg-gradient-to-br from-violet-50/50 via-transparent to-cyan-50/50'}`} />
                  <div className="relative">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/30 float-animation">
                      <Upload className="w-10 h-10 text-white" />
                    </div>
                    <h3 className={`font-semibold text-xl mb-2 ${textClass}`}>No Test Log Data</h3>
                    <p className={`text-sm max-w-md mx-auto mb-4 ${subTextClass}`}>
                      Upload the overall test log file to view chip test results, pattern analysis, and hierarchy.
                    </p>
                    <button
                      onClick={() => setShowTestLogModal(true)}
                      className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isDark
                          ? 'bg-violet-500/20 border border-violet-500/30 text-violet-300 hover:bg-violet-500/30'
                          : 'bg-violet-50 border border-violet-200 text-violet-700 hover:bg-violet-100'
                      }`}
                    >
                      Upload Test Log File
                    </button>
                  </div>
                </motion.div>
              )}

              {hasTestLog && <UploadSummary lotData={lotData} testLogFileName={testLogFileName} onSendToAI={handleSendToAI} />}

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                {metricCards.map((card, i) => (
                  <StatCard key={card.label} value={hasTestLog ? card.value : 0} label={card.label} sub={hasTestLog ? card.sub : '-'} icon={card.icon} color={card.color} delay={i * 0.05} />
                ))}
              </div>

              {/* Test Type Quick Stats */}
              {hasTestLog && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                  {[
                    { name: 'Chain', icon: <Zap className="w-4 h-4" />, color: 'text-amber-500', bg: 'bg-amber-50' },
                    { name: 'Stuck-at', icon: <Activity className="w-4 h-4" />, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { name: 'At-speed', icon: <Gauge className="w-4 h-4" />, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { name: 'MBIST', icon: <MemoryStick className="w-4 h-4" />, color: 'text-purple-500', bg: 'bg-purple-50' },
                  ].map((test, i) => (
                    <TestTypeCard key={test.name} test={test} delay={0.3 + i * 0.05} lotData={lotData} />
                  ))}
                </div>
              )}

              {/* Charts Row */}
              {hasTestLog && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <ChipBarGraph chips={lotData.chips} />
                  <PatternFailureGraph chips={lotData.chips} />
                </div>
              )}

              {/* Success Rate + Test Hierarchy */}
              {hasTestLog && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1">
                    <Card3D>
                      <div className="p-5">
                        <h3 className={`font-semibold text-sm mb-4 ${textClass}`}>Overall Success Rate</h3>
                        <div className="flex items-center justify-center">
                          <div className="relative w-44 h-44">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                              <defs>
                                <linearGradient id="passGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#10b981" />
                                  <stop offset="100%" stopColor="#34d399" />
                                </linearGradient>
                              </defs>
                              <circle cx="50" cy="50" r="40" fill="none" stroke={isDark ? 'rgba(239,68,68,0.2)' : '#fee2e2'} strokeWidth="10" />
                              <circle cx="50" cy="50" r="40" fill="none" stroke="url(#passGrad)" strokeWidth="10"
                                strokeDasharray={`${(parseFloat(accuracy) / 100) * 251.2} 251.2`} strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <motion.span className={`text-3xl font-bold ${textClass}`} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', delay: 0.5 }}>
                                {accuracy}%
                              </motion.span>
                              <span className={`text-[10px] ${subTextClass}`}>Accuracy</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-center gap-6 mt-4">
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-gradient-to-r from-red-400 to-red-500" />
                            <span className={`text-xs ${subTextClass}`}>Failed</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500" />
                            <span className={`text-xs ${subTextClass}`}>Passed</span>
                          </div>
                        </div>
                      </div>
                    </Card3D>
                  </div>
                  <div className="lg:col-span-2">
                    <TestHierarchy chips={lotData.chips} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Test Logs View */}
          {activeView === 'logs' && <TestLogsPage lotData={lotData} />}

          {/* Settings View */}
          {activeView === 'settings' && (
            <div className="p-6">
              <div className="max-w-2xl">
                <h2 className={`text-xl font-semibold mb-6 ${textClass}`}>Settings</h2>
                <div className="space-y-4">
                  {/* Theme Toggle Card */}
                  <Card3D>
                    <div className="p-5">
                      <h3 className={`text-sm font-semibold mb-4 ${textClass}`}>Appearance</h3>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Theme</p>
                          <p className={`text-xs ${subTextClass}`}>Choose your preferred visual theme</p>
                        </div>
                        <button
                          onClick={toggleTheme}
                          className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${
                            isDark
                              ? 'bg-slate-700 border border-white/10 text-white hover:bg-slate-600'
                              : 'bg-gray-100 border border-gray-200 text-gray-900 hover:bg-gray-200'
                          }`}
                        >
                          {isDark ? (
                            <>
                              <Sun className="w-4 h-4 text-amber-400" />
                              <span className="text-sm font-medium">Light Mode</span>
                            </>
                          ) : (
                            <>
                              <Moon className="w-4 h-4 text-violet-500" />
                              <span className="text-sm font-medium">Dark Mode</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </Card3D>

                  <Card3D delay={0.1}>
                    <div className="p-5">
                      <h3 className={`text-sm font-semibold mb-3 ${textClass}`}>Platform Configuration</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Config File</p>
                            <p className={`text-xs ${subTextClass}`}>Current block and test configuration</p>
                          </div>
                          <span className={`text-sm font-mono px-3 py-1 rounded-lg border ${
                            isDark ? 'text-violet-300 bg-violet-500/10 border-violet-500/20' : 'text-violet-600 bg-violet-50 border-violet-200'
                          }`}>
                            {configFile}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Vendor</p>
                            <p className={`text-xs ${subTextClass}`}>Selected vendor profile</p>
                          </div>
                          <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{vendorName}</span>
                        </div>
                      </div>
                    </div>
                  </Card3D>

                  <Card3D delay={0.2}>
                    <div className="p-5">
                      <h3 className={`text-sm font-semibold mb-3 ${textClass}`}>Test Configuration</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Blocks</span>
                          <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{config.blocks.join(', ')}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Tests</span>
                          <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{config.tests.join(', ')}</span>
                        </div>
                      </div>
                    </div>
                  </Card3D>

                  <Card3D delay={0.3}>
                    <div className="p-5">
                      <h3 className={`text-sm font-semibold mb-3 ${textClass}`}>User</h3>
                      <div className="flex items-center justify-between">
                        <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Username</span>
                        <span className={`text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{username}</span>
                      </div>
                    </div>
                  </Card3D>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Chat Panel */}
      <AIChatPanel
        isOpen={showAIChat}
        onToggle={() => setShowAIChat(!showAIChat)}
        lotData={sentToAI && hasTestLog ? {
          reportId: lotData.reportId,
          totalChips: stats.total,
          validChips: stats.valid,
          invalidChips: stats.invalid,
          totalPatterns: stats.totalPatterns,
          passedPatterns: stats.passedPatterns,
          failedPatterns: stats.failedPatterns,
        } : null}
        analysisResults={analysisResults}
      />

      {/* Test Log Upload Modal */}
      <TestLogUploadModal
        isOpen={showTestLogModal}
        onClose={() => setShowTestLogModal(false)}
        onUpload={(fileName) => {
          onTestLogUpload(fileName);
          setShowTestLogModal(false);
        }}
      />
    </div>
  );
}
