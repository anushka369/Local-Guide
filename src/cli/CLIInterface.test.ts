import { CLIInterface } from './CLIInterface';
import { LocalCultureAssistant } from '../LocalCultureAssistant';
import * as readline from 'readline';

// Mock dependencies
jest.mock('../LocalCultureAssistant');

// Mock readline module
const mockRlInterface = {
  question: jest.fn(),
  prompt: jest.fn(),
  on: jest.fn(),
  close: jest.fn()
};

jest.mock('readline', () => ({
  createInterface: jest.fn(() => mockRlInterface)
}));

describe('CLIInterface', () => {
  let cli: CLIInterface;
  let mockAssistant: jest.Mocked<LocalCultureAssistant>;
  let consoleLogSpy: jest.SpyInstance;

  beforeEach(() => {
    // Mock console.log to capture output
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    
    // Mock LocalCultureAssistant
    mockAssistant = {
      getConfig: jest.fn().mockReturnValue({
        contextDirectory: './contexts',
        autoReload: true,
        maxQueryLength: 500,
        queryTimeout: 5000,
        maxRecommendations: 5,
        includeExamples: true,
        verboseResponses: false,
        logLevel: 'info',
        logToFile: false,
        logFilePath: './logs/app.log',
        promptSymbol: '> ',
        showWelcome: true,
        colorOutput: true,
        cacheEnabled: true,
        maxCacheSize: 100
      }),
      getAvailableRegions: jest.fn(),
      loadRegion: jest.fn(),
      processQuery: jest.fn(),
      getStatus: jest.fn(),
      updateConfig: jest.fn(),
      clearCache: jest.fn(),
      getCacheStats: jest.fn()
    } as any;
    
    (LocalCultureAssistant as jest.Mock).mockImplementation(() => mockAssistant);
    
    // Reset readline mock
    jest.clearAllMocks();
    
    cli = new CLIInterface();
  });

  afterEach(() => {
    jest.clearAllMocks();
    consoleLogSpy.mockRestore();
  });

  describe('initialization', () => {
    it('should create CLI interface with proper configuration', () => {
      expect(LocalCultureAssistant).toHaveBeenCalled();
      expect(readline.createInterface).toHaveBeenCalledWith({
        input: process.stdin,
        output: process.stdout,
        prompt: '> '
      });
    });
  });

  describe('help system', () => {
    it('should display comprehensive help information', () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: true,
        currentRegion: 'Test Region',
        availableRegions: ['Test Region'],
        totalQueries: 0,
        uptime: 1000
      });

      const cliAny = cli as any;
      cliAny.displayHelp();

      expect(consoleLogSpy).toHaveBeenCalledWith('\n📖 Local Culture Assistant Help');
      expect(consoleLogSpy).toHaveBeenCalledWith('===============================');
      expect(consoleLogSpy).toHaveBeenCalledWith('\n🎯 What you can ask:');
      expect(consoleLogSpy).toHaveBeenCalledWith('  • Slang translations: "What does \'hella\' mean?"');
      expect(consoleLogSpy).toHaveBeenCalledWith('  • Food recommendations: "Where should I eat?"');
    });

    it('should display available commands in help', () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: false,
        currentRegion: null,
        availableRegions: [],
        totalQueries: 0,
        uptime: 1000
      });

      const cliAny = cli as any;
      cliAny.displayHelp();

      expect(consoleLogSpy).toHaveBeenCalledWith('\n⚡ Commands:');
      expect(consoleLogSpy).toHaveBeenCalledWith('  help     - Show this help message');
      expect(consoleLogSpy).toHaveBeenCalledWith('  regions  - List all available regions');
      expect(consoleLogSpy).toHaveBeenCalledWith('  status   - Show application status and statistics');
      expect(consoleLogSpy).toHaveBeenCalledWith('  config   - Display current configuration');
      expect(consoleLogSpy).toHaveBeenCalledWith('  cache    - Show cache statistics');
      expect(consoleLogSpy).toHaveBeenCalledWith('  quit     - Exit the application');
    });
  });

  describe('command handling', () => {
    it('should handle quit command', async () => {
      const cliAny = cli as any;
      const result = await cliAny.handleCommand('quit');
      
      expect(result).toBe(true);
      expect(mockRlInterface.close).toHaveBeenCalled();
    });

    it('should handle help command', async () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: false,
        currentRegion: null,
        availableRegions: [],
        totalQueries: 0,
        uptime: 1000
      });

      const cliAny = cli as any;
      const result = await cliAny.handleCommand('help');
      
      expect(result).toBe(true);
      expect(consoleLogSpy).toHaveBeenCalledWith('\n📖 Local Culture Assistant Help');
    });

    it('should handle status command', async () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: true,
        currentRegion: 'Test Region',
        availableRegions: ['Test Region'],
        totalQueries: 10,
        uptime: 30000
      });

      mockAssistant.getConfig.mockReturnValue({
        contextDirectory: './contexts',
        autoReload: true,
        maxQueryLength: 500,
        queryTimeout: 5000,
        maxRecommendations: 5,
        includeExamples: true,
        verboseResponses: false,
        logLevel: 'info',
        logToFile: false,
        logFilePath: './logs/app.log',
        promptSymbol: '> ',
        showWelcome: true,
        colorOutput: true,
        cacheEnabled: true,
        maxCacheSize: 100
      });

      const cliAny = cli as any;
      const result = await cliAny.handleCommand('status');
      
      expect(result).toBe(true);
      expect(consoleLogSpy).toHaveBeenCalledWith('\n📊 Application Status');
      expect(consoleLogSpy).toHaveBeenCalledWith('🌍 Current Region: Test Region');
      expect(consoleLogSpy).toHaveBeenCalledWith('💬 Total Queries: 10');
    });

    it('should return false for non-command input', async () => {
      const cliAny = cli as any;
      const result = await cliAny.handleCommand('what does hella mean?');
      
      expect(result).toBe(false);
    });
  });

  describe('query processing', () => {
    it('should process queries through the assistant', async () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: true,
        currentRegion: 'Test Region',
        availableRegions: ['Test Region'],
        totalQueries: 0,
        uptime: 1000
      });

      mockAssistant.processQuery.mockResolvedValue({
        query: 'test query',
        response: 'Test response',
        confidence: 0.8,
        processingTime: 100,
        region: 'Test Region'
      });

      const cliAny = cli as any;
      await cliAny.processQuery('test query');

      expect(mockAssistant.processQuery).toHaveBeenCalledWith('test query');
      expect(consoleLogSpy).toHaveBeenCalledWith('💡 Test response');
      expect(consoleLogSpy).toHaveBeenCalledWith('\n🎯 Confidence: 80%');
      expect(consoleLogSpy).toHaveBeenCalledWith('⚡ Processed in 100ms');
    });

    it('should handle queries when no region is loaded', async () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: false,
        currentRegion: null,
        availableRegions: [],
        totalQueries: 0,
        uptime: 1000
      });

      const cliAny = cli as any;
      await cliAny.processQuery('test query');

      expect(consoleLogSpy).toHaveBeenCalledWith('❌ No region loaded. Please select a region first.');
      expect(consoleLogSpy).toHaveBeenCalledWith('💡 Use the "switch" command to select a region.');
    });

    it('should handle empty queries', async () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: true,
        currentRegion: 'Test Region',
        availableRegions: ['Test Region'],
        totalQueries: 0,
        uptime: 1000
      });

      const cliAny = cli as any;
      await cliAny.processQuery('');

      expect(consoleLogSpy).toHaveBeenCalledWith('💡 Please enter a question or query.');
      expect(mockAssistant.processQuery).not.toHaveBeenCalled();
    });

    it('should handle query processing errors', async () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: true,
        currentRegion: 'Test Region',
        availableRegions: ['Test Region'],
        totalQueries: 0,
        uptime: 1000
      });

      mockAssistant.processQuery.mockRejectedValue(new Error('Processing failed'));

      const cliAny = cli as any;
      await cliAny.processQuery('test query');

      expect(consoleLogSpy).toHaveBeenCalledWith('❌ Error processing query: Processing failed');
    });
  });

  describe('region management', () => {
    it('should list available regions', () => {
      mockAssistant.getAvailableRegions.mockReturnValue(['San Francisco', 'New York']);
      mockAssistant.getStatus.mockReturnValue({
        isReady: true,
        currentRegion: 'San Francisco',
        availableRegions: ['San Francisco', 'New York'],
        totalQueries: 0,
        uptime: 1000
      });

      const cliAny = cli as any;
      cliAny.listRegions();

      expect(consoleLogSpy).toHaveBeenCalledWith('\n📍 Available regions:');
      expect(consoleLogSpy).toHaveBeenCalledWith('  1. San Francisco (current)');
      expect(consoleLogSpy).toHaveBeenCalledWith('  2. New York');
    });

    it('should handle reload when no region is loaded', () => {
      mockAssistant.getStatus.mockReturnValue({
        isReady: false,
        currentRegion: null,
        availableRegions: [],
        totalQueries: 0,
        uptime: 1000
      });

      const cliAny = cli as any;
      cliAny.reloadCurrentRegion();

      expect(consoleLogSpy).toHaveBeenCalledWith('❌ No region currently loaded.');
      expect(consoleLogSpy).toHaveBeenCalledWith('💡 Use the "switch" command to select a region first.');
    });
  });
});