import { useState, useCallback } from 'react';
import LoginPage from './components/LoginPage';
import ConfigUploadPage from './components/ConfigUploadPage';
import Dashboard from './components/Dashboard';
import type { ConfigData, LotData, StilFileInfo, AnalysisResult, TestLogEntry } from './data/mockData';
import { generateLotDataFromConfig, parseStilFile, analyzeStilAgainstTestLog } from './data/mockData';

interface Vendor {
  name: string;
  file: string;
}

type AppScreen = 'login' | 'configUpload' | 'dashboard';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('login');
  const [username, setUsername] = useState('');
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [config, setConfig] = useState<ConfigData | null>(null);
  const [lotData, setLotData] = useState<LotData | null>(null);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
  const [testLogFileName, setTestLogFileName] = useState('');

  const handleLogin = (user: string, selectedVendor: Vendor) => {
    setUsername(user);
    setVendor(selectedVendor);
    setScreen('configUpload');
  };

  const handleLogout = () => {
    setScreen('login');
    setUsername('');
    setVendor(null);
    setConfig(null);
    setLotData(null);
    setAnalysisResults([]);
    setTestLogFileName('');
  };

  const handleConfigUpload = (_file: File, parsedConfig: ConfigData) => {
    setConfig(parsedConfig);
    setLotData({
      reportId: 'Test Report 00',
      vendor: parsedConfig.vendor,
      configFile: 'vendorA.config',
      chips: [],
      totalPatterns: 0,
      totalFlops: 0,
      totalChains: 0,
      config: parsedConfig,
      stilFiles: [],
      testLogEntries: [],
    });
    setScreen('dashboard');
  };

  const handleTestLogUpload = useCallback((fileName: string) => {
    if (!config) return;
    setTestLogFileName(fileName);
    const newLotData = generateLotDataFromConfig(config, 'vendorA.config');
    setLotData(newLotData);
  }, [config]);

  const handleTestUpload = useCallback((testName: string, blockName: string, file: File) => {
    const stilInfo = parseStilFile(file.name, testName, blockName);
    
    const entry: TestLogEntry = {
      id: `LOG-${Date.now()}`,
      testName,
      blockName,
      fileName: file.name,
      timestamp: new Date(),
      patternCount: stilInfo.patternCount,
      chainCount: stilInfo.chainCount,
      flopCount: stilInfo.flopCount,
      status: 'processed',
    };

    setLotData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        stilFiles: [...prev.stilFiles, stilInfo],
        testLogEntries: [...prev.testLogEntries, entry],
      };
    });
    return stilInfo;
  }, []);

  const handleStilAnalysis = useCallback((stilInfo: StilFileInfo) => {
    if (!lotData || lotData.chips.length === 0) {
      const result: AnalysisResult = {
        atRiskPatterns: [],
        reason: 'No test log data available. Please upload the test log file first.',
        suggestion: 'Upload the overall test log file to enable cross-check analysis.',
        stilInfo,
      };
      setAnalysisResults((prev) => [...prev, result]);
      return result;
    }
    const result = analyzeStilAgainstTestLog(stilInfo, lotData.chips);
    setAnalysisResults((prev) => [...prev, result]);
    return result;
  }, [lotData]);

  if (screen === 'login') {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (screen === 'configUpload' && vendor) {
    return (
      <ConfigUploadPage
        username={username}
        vendor={vendor}
        onConfigUpload={handleConfigUpload}
      />
    );
  }

  if (screen === 'dashboard' && vendor && lotData && config) {
    return (
      <Dashboard
        username={username}
        vendorName={vendor.name}
        configFile="vendorA.config"
        lotData={lotData}
        config={config}
        testLogFileName={testLogFileName}
        analysisResults={analysisResults}
        onLogout={handleLogout}
        onTestLogUpload={handleTestLogUpload}
        onTestUpload={handleTestUpload}
        onStilAnalysis={handleStilAnalysis}
      />
    );
  }

  return <LoginPage onLogin={handleLogin} />;
}
