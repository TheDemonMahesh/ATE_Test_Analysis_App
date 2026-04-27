export interface Pattern {
  id: string;
  status: 'pass' | 'fail';
}

export interface Block {
  name: string;
  patterns: Pattern[];
}

export interface Test {
  name: string;
  blocks: Block[];
}

export interface Chip {
  id: string;
  status: 'valid' | 'invalid';
  tests: Test[];
}

export interface ConfigData {
  vendor: string;
  blocks: string[];
  tests: string[];
}

export interface StilFileInfo {
  testName: string;
  blockName: string;
  patternCount: number;
  chainCount: number;
  flopCount: number;
  patterns: string[];
}

export interface TestLogEntry {
  id: string;
  testName: string;
  blockName: string;
  fileName: string;
  timestamp: Date;
  patternCount: number;
  chainCount: number;
  flopCount: number;
  status: 'processed' | 'failed' | 'pending';
}

export interface LotData {
  reportId: string;
  vendor: string;
  configFile: string;
  chips: Chip[];
  totalPatterns: number;
  totalFlops: number;
  totalChains: number;
  config: ConfigData;
  stilFiles: StilFileInfo[];
  testLogEntries: TestLogEntry[];
}

export interface PatternFailure {
  patternId: string;
  failureCount: number;
  failedChips: string[];
  testType: string;
  blockInfo: string;
}

export interface PatternDetail {
  patternId: string;
  testName: string;
  blockName: string;
  chipStatus: { chipId: string; status: 'pass' | 'fail' }[];
}

export interface AnalysisResult {
  atRiskPatterns: string[];
  reason: string;
  suggestion: string;
  stilInfo: StilFileInfo;
}

export function parseConfigFile(content: string): ConfigData {
  const lines = content.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
  const blocks: string[] = [];
  const tests: string[] = [];
  let currentBlock: string | null = null;

  for (const line of lines) {
    if (line.toUpperCase().startsWith('BLOCK')) {
      currentBlock = line.replace(/^BLOCK\s*/i, '').trim();
      if (currentBlock && !blocks.includes(currentBlock)) {
        blocks.push(currentBlock);
      }
    } else if (currentBlock && line.length > 0 && !line.startsWith('#')) {
      if (!tests.includes(line)) {
        tests.push(line);
      }
    }
  }

  if (blocks.length === 0) {
    blocks.push('BlockA', 'BlockB');
  }
  if (tests.length === 0) {
    tests.push('Chain', 'Stuck-at', 'At-speed', 'MBIST');
  }

  return {
    vendor: 'VendorA',
    blocks,
    tests,
  };
}

// Generate 15 chips: 13 valid, 2 invalid
// Every chip has BOTH passed and failed patterns
// Valid = passes majority (>70%) of patterns
// Invalid = fails majority or vendor-removed
export function generateTestLogData(config: ConfigData): Chip[] {
  const chips: Chip[] = [];
  const CHIP_COUNT = 15;

  // 2 invalid chips: vendor removed (C0008, C0015)
  const vendorRemoved = new Set(['C0008', 'C0015']);

  for (let i = 0; i < CHIP_COUNT; i++) {
    const chipId = `C${String(i + 1).padStart(4, '0')}`;
    const isVendorRemoved = vendorRemoved.has(chipId);

    const chipTests: Test[] = config.tests.map((testName) => {
      const basePatternCount =
        testName === 'Chain' ? 24 :
        testName === 'Stuck-at' ? 20 :
        testName === 'At-speed' ? 16 : 14;

      return {
        name: testName,
        blocks: config.blocks.map((blockName) => {
          const patterns: Pattern[] = [];
          for (let p = 0; p < basePatternCount; p++) {
            const pid = `P${String(p + 1).padStart(3, '0')}`;
            
            // Every chip has some failures - deterministic based on chip+test+block+pattern
            const seed = (
              (chipId.charCodeAt(2) + chipId.charCodeAt(3) + chipId.charCodeAt(4)) * 7 +
              p * 13 +
              testName.charCodeAt(0) * 3 +
              blockName.charCodeAt(blockName.length - 1) * 11
            ) % 100;
            
            // ~20-30% failure rate for all chips so everyone has some fails
            const status: 'pass' | 'fail' = seed < 25 ? 'fail' : 'pass';
            patterns.push({ id: pid, status });
          }
          return { name: blockName, patterns };
        }),
      };
    });

    // Calculate overall pass rate for this chip
    let totalPatterns = 0;
    let passCount = 0;
    chipTests.forEach((t) => {
      t.blocks.forEach((b) => {
        b.patterns.forEach((p) => {
          totalPatterns++;
          if (p.status === 'pass') passCount++;
        });
      });
    });

    // Valid if pass rate > 70% AND not vendor removed
    const passRate = passCount / totalPatterns;
    const isValid = passRate > 0.7 && !isVendorRemoved;

    chips.push({
      id: chipId,
      status: isValid ? 'valid' : 'invalid',
      tests: chipTests,
    });
  }

  return chips;
}

export function generateLotDataFromConfig(config: ConfigData, _configFileName: string): LotData {
  const chips = generateTestLogData(config);

  let totalPatterns = 0;

  chips.forEach((chip) => {
    chip.tests.forEach((test) => {
      test.blocks.forEach((block) => {
        totalPatterns += block.patterns.length;
      });
    });
  });

  return {
    reportId: 'Test Report 00',
    vendor: config.vendor,
    configFile: 'vendorA.config',
    chips,
    totalPatterns,
    totalFlops: 12480,
    totalChains: 32,
    config,
    stilFiles: [],
    testLogEntries: [],
  };
}

export function getChipStats(chips: Chip[]) {
  const valid = chips.filter((c) => c.status === 'valid');
  const invalid = chips.filter((c) => c.status === 'invalid');

  let totalPass = 0;
  let totalFail = 0;

  chips.forEach((chip) => {
    chip.tests.forEach((test) => {
      test.blocks.forEach((block) => {
        block.patterns.forEach((p) => {
          if (p.status === 'pass') totalPass++;
          else totalFail++;
        });
      });
    });
  });

  return {
    total: chips.length,
    valid: valid.length,
    invalid: invalid.length,
    totalPatterns: totalPass + totalFail,
    passedPatterns: totalPass,
    failedPatterns: totalFail,
  };
}

export function getChipPassFail(chips: Chip[]): { chipId: string; pass: number; fail: number; status: string }[] {
  return chips.map((chip) => {
    let pass = 0;
    let fail = 0;
    chip.tests.forEach((test) => {
      test.blocks.forEach((block) => {
        block.patterns.forEach((p) => {
          if (p.status === 'pass') pass++;
          else fail++;
        });
      });
    });
    return { chipId: chip.id, pass, fail, status: chip.status };
  });
}

export function getPatternFailures(chips: Chip[]): PatternFailure[] {
  const patternMap = new Map<string, PatternFailure>();

  chips.forEach((chip) => {
    chip.tests.forEach((test) => {
      test.blocks.forEach((block) => {
        block.patterns.forEach((p) => {
          if (p.status === 'fail') {
            const key = `${p.id}-${test.name}-${block.name}`;
            if (!patternMap.has(key)) {
              patternMap.set(key, {
                patternId: p.id,
                failureCount: 0,
                failedChips: [],
                testType: test.name,
                blockInfo: block.name,
              });
            }
            const entry = patternMap.get(key)!;
            entry.failureCount++;
            if (!entry.failedChips.includes(chip.id)) {
              entry.failedChips.push(chip.id);
            }
          }
        });
      });
    });
  });

  return Array.from(patternMap.values())
    .sort((a, b) => b.failureCount - a.failureCount)
    .slice(0, 50);
}

export function getPatternDetail(chips: Chip[], patternId: string, testName: string, blockName: string): PatternDetail {
  const chipStatus: { chipId: string; status: 'pass' | 'fail' }[] = [];

  chips.forEach((chip) => {
    const test = chip.tests.find((t) => t.name === testName);
    if (!test) return;
    const block = test.blocks.find((b) => b.name === blockName);
    if (!block) return;
    const pattern = block.patterns.find((p) => p.id === patternId);
    if (pattern) {
      chipStatus.push({ chipId: chip.id, status: pattern.status });
    }
  });

  return {
    patternId,
    testName,
    blockName,
    chipStatus,
  };
}

export function parseStilFile(_fileName: string, testName: string, blockName: string): StilFileInfo {
  const patternCount = Math.floor(Math.random() * 20) + 12;
  const patterns = Array.from({ length: patternCount }, (_, i) => `P${String(i + 1).padStart(3, '0')}`);

  return {
    testName,
    blockName,
    patternCount,
    chainCount: Math.floor(Math.random() * 8) + 2,
    flopCount: Math.floor(Math.random() * 500) + 100,
    patterns,
  };
}

export function analyzeStilAgainstTestLog(
  stilInfo: StilFileInfo,
  chips: Chip[]
): AnalysisResult {
  const failures = getPatternFailures(chips);
  const atRiskPatterns: string[] = [];

  stilInfo.patterns.forEach((pid) => {
    const historicalFailure = failures.find((f) => f.patternId === pid && f.testType === stilInfo.testName);
    if (historicalFailure) {
      atRiskPatterns.push(pid);
    }
  });

  const failingPatternIds = new Set(failures.map((f) => f.patternId));
  stilInfo.patterns.forEach((pid) => {
    if (!atRiskPatterns.includes(pid)) {
      const num = parseInt(pid.replace('P', ''), 10);
      for (let offset = 1; offset <= 2; offset++) {
        const nearby = `P${String(num + offset).padStart(3, '0')}`;
        if (failingPatternIds.has(nearby)) {
          atRiskPatterns.push(pid);
          break;
        }
      }
    }
  });

  const uniqueAtRisk = [...new Set(atRiskPatterns)];

  let reason = '';
  let suggestion = '';

  if (uniqueAtRisk.length === 0) {
    reason = 'No historical failures detected for the patterns in this STIL file.';
    suggestion = 'Proceed with standard testing. Monitor for any new failure patterns.';
  } else {
    reason = `${uniqueAtRisk.length} of ${stilInfo.patternCount} patterns in this STIL file have historical failures or are adjacent to known failing patterns in the test log.`;
    suggestion = `Focus testing on patterns: ${uniqueAtRisk.join(', ')}. Consider running extended validation.`;
  }

  return { atRiskPatterns: uniqueAtRisk, reason, suggestion, stilInfo };
}
