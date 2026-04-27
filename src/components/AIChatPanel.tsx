import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User, Send, Maximize2, Minimize2, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { AnalysisResult } from '../data/mockData';

interface Message {
  id: string;
  type: 'ai' | 'user';
  content: string;
  timestamp: Date;
  meta?: Record<string, string | number>;
  isAnalysis?: boolean;
  analysisData?: AnalysisResult;
}

interface AIChatPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  lotData?: {
    reportId: string;
    totalChips: number;
    validChips: number;
    invalidChips: number;
    totalPatterns: number;
    passedPatterns: number;
    failedPatterns: number;
  } | null;
  analysisResults: AnalysisResult[];
}

export default function AIChatPanel({ isOpen, onToggle, lotData, analysisResults }: AIChatPanelProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [messages, setMessages] = useState<Message[]>([
    { id: '1', type: 'ai', content: 'Hello! I am your AI Test Agent. Ready to analyze semiconductor test patterns.', timestamp: new Date() },
  ]);
  const [input, setInput] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    if (lotData) {
      const accuracy = lotData.totalPatterns > 0 ? ((lotData.passedPatterns / lotData.totalPatterns) * 100).toFixed(1) : '0';
      setMessages((prev) => [...prev, {
        id: Date.now().toString(), type: 'ai', content: `${lotData.reportId} analysis complete.`, timestamp: new Date(),
        meta: { 'Total Chips': lotData.totalChips, 'Valid': lotData.validChips, 'Invalid': lotData.invalidChips, 'Patterns': lotData.totalPatterns, 'Passed': lotData.passedPatterns, 'Failed': lotData.failedPatterns, 'Accuracy': `${accuracy}%` },
      }]);
    }
  }, [lotData]);

  useEffect(() => {
    if (analysisResults.length === 0) return;
    const latest = analysisResults[analysisResults.length - 1];
    const alreadyShown = messages.some((m) => m.isAnalysis && m.analysisData?.stilInfo.testName === latest.stilInfo.testName && m.analysisData?.stilInfo.blockName === latest.stilInfo.blockName);
    if (alreadyShown) return;

    const content = latest.atRiskPatterns.length > 0
      ? `STIL Analysis for ${latest.stilInfo.testName} (${latest.stilInfo.blockName}): ${latest.atRiskPatterns.length} of ${latest.stilInfo.patternCount} patterns are at risk.`
      : `STIL Analysis for ${latest.stilInfo.testName} (${latest.stilInfo.blockName}): All ${latest.stilInfo.patternCount} patterns appear safe.`;

    setMessages((prev) => [...prev, {
      id: `analysis-${Date.now()}`, type: 'ai', content, timestamp: new Date(), isAnalysis: true, analysisData: latest,
      meta: { 'Test': latest.stilInfo.testName, 'Block': latest.stilInfo.blockName, 'Patterns': latest.stilInfo.patternCount, 'At Risk': latest.atRiskPatterns.length, 'Chains': latest.stilInfo.chainCount, 'Flops': latest.stilInfo.flopCount },
    }]);
  }, [analysisResults]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), type: 'user', content: input.trim(), timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTimeout(() => {
      const responses = [
        'Analyzing the pattern failure distribution across blocks...',
        'The failure rate in BlockB is higher than BlockA. Recommend reviewing the scan chain configuration.',
        'Based on the test log, I see clustering of failures in the At-speed test patterns.',
        'The yield for this lot is within expected parameters. No critical issues detected.',
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), type: 'ai', content: randomResponse, timestamp: new Date() }]);
    }, 1000);
  };

  if (!isOpen) return null;

  const headerBg = isDark ? 'bg-gradient-to-r from-slate-800 to-slate-900' : 'bg-gradient-to-r from-violet-50 to-purple-50';
  const msgBg = isDark ? 'bg-slate-900' : 'bg-gray-50';
  const aiMsg = isDark ? 'bg-slate-800 border-white/10 text-slate-200' : 'bg-white border-gray-200 text-gray-700';
  const userMsg = isDark ? 'bg-violet-500/20 border-violet-500/30 text-white' : 'bg-violet-50 border-violet-200 text-gray-900';

  return (
    <AnimatePresence>
      <motion.div initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 300, opacity: 0 }}
        className={`flex flex-col border-l shadow-xl transition-colors duration-500 ${
          isMinimized ? 'w-16' : 'w-80'
        } ${isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'}`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b transition-colors duration-500 ${headerBg} ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
          {!isMinimized && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>AI Analysis Agent</h3>
                <div className="flex items-center gap-1">
                  <motion.span className="w-1.5 h-1.5 rounded-full bg-emerald-500" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />
                  <span className="text-[10px] text-emerald-500">Ready</span>
                </div>
              </div>
            </div>
          )}
          <div className="flex items-center gap-1">
            <button onClick={() => setIsMinimized(!isMinimized)}
              className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:bg-white/10 hover:text-white' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-900'}`}>
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </button>
            {!isMinimized && (
              <button onClick={onToggle}
                className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-400 hover:bg-white/10 hover:text-white' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-900'}`}>
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Messages */}
            <div className={`flex-1 overflow-y-auto p-4 space-y-4 transition-colors duration-500 ${msgBg}`}>
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-2 ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.type === 'ai' ? 'bg-gradient-to-br from-violet-500 to-purple-600' : 'bg-gray-200'
                  }`}>
                    {msg.type === 'ai' ? <Bot className="w-3.5 h-3.5 text-white" /> : <User className="w-3.5 h-3.5 text-gray-600" />}
                  </div>
                  <div className={`max-w-[80%] ${msg.type === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`p-3 rounded-xl text-xs leading-relaxed border shadow-sm ${msg.type === 'ai' ? aiMsg : userMsg}`}>
                      {msg.content}
                      {msg.isAnalysis && msg.analysisData && msg.analysisData.atRiskPatterns.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-white/10">
                          <div className="flex items-center gap-1 mb-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500" />
                            <span className="text-[10px] font-medium text-amber-400">At-Risk Patterns:</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {msg.analysisData.atRiskPatterns.map((p) => (
                              <span key={p} className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                isDark ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-red-50 border-red-200 text-red-600'
                              }`}>{p}</span>
                            ))}
                          </div>
                          <p className={`text-[10px] mt-1.5 ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{msg.analysisData.suggestion}</p>
                        </div>
                      )}
                      {msg.isAnalysis && msg.analysisData && msg.analysisData.atRiskPatterns.length === 0 && (
                        <div className="mt-2 pt-2 border-t border-white/10">
                          <div className="flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            <span className="text-[10px] font-medium text-emerald-400">All patterns clear</span>
                          </div>
                        </div>
                      )}
                      {msg.meta && (
                        <div className={`mt-2 pt-2 border-t grid grid-cols-2 gap-x-3 gap-y-1 ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
                          {Object.entries(msg.meta).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className={isDark ? 'text-slate-500' : 'text-gray-400'}>{key}:</span>
                              <span className={key === 'Failed' ? 'text-red-400' : key === 'Accuracy' ? 'text-violet-400' : 'text-emerald-400'}>{value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className={`text-[10px] mt-1 block ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            <div className={`px-4 py-2 border-t transition-colors duration-500 ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
              <p className={`text-[10px] mb-2 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>Quick Test Actions:</p>
              <div className="flex flex-wrap gap-1.5">
                {['Chain', 'Stuck-at', 'At-speed', 'MBIST'].map((test) => (
                  <button key={test} onClick={() => setInput(`Analyze ${test} test patterns`)}
                    className={`px-2 py-1 rounded-md text-[11px] transition-colors ${
                      isDark ? 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-200' : 'bg-gray-100 border border-gray-200 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                    }`}>{test}</button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className={`p-4 border-t transition-colors duration-500 ${isDark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-2">
                <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask AI..."
                  className={`flex-1 px-3 py-2 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-violet-500/50 ${
                    isDark ? 'bg-white/5 border border-white/10 text-white placeholder-slate-500' : 'bg-gray-100 border border-gray-200 text-gray-900 placeholder-gray-400'
                  }`}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()} />
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSend}
                  className="p-2 rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/30">
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
