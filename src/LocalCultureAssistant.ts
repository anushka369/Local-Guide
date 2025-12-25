import { ContextManager } from './services/ContextManager';
import { QueryProcessor } from './services/QueryProcessor';
import { KnowledgeMatcher } from './services/KnowledgeMatcher';
import { ResponseGenerator } from './services/ResponseGenerator';
import { CustomsHandler } from './services/CustomsHandler';
import { TransportationHandler } from './services/TransportationHandler';
import { SocialBehaviorGuide } from './services/SocialBehaviorGuide';
import { RegionProfile } from './models/RegionProfile';
import { ConfigManager, AppConfig } from './config/AppConfig';
import { Logger, LogLevel, createLogger } from './utils/Logger';

/**
 * Query result interface
 */
export interface QueryResult {
  query: string;
  response: string;
  culturalContext?: string;
  confidence: number;
  processingTime: number;
  region: string;
}

/**
 * Assistant status interface
 */
export interface AssistantStatus {
  isReady: boolean;
  currentRegion: string | null;
  availableRegions: string[];
  lastQuery?: string;
  totalQueries: number;
  uptime: number;
}

/**
 * Main Local Culture Assistant class that integrates all components
 * with comprehensive configuration, logging, and error handling
 */
export class LocalCultureAssistant {
  private contextManager: ContextManager;
  private queryProcessor: QueryProcessor;
  private knowledgeMatcher: KnowledgeMatcher;
  private responseGenerator: ResponseGenerator;
  private customsHandler: CustomsHandler;
  private transportationHandler: TransportationHandler;
  private socialBehaviorGuide: SocialBehaviorGuide;
  private configManager: ConfigManager;
  private logger: Logger;
  
  private currentRegion: RegionProfile | null = null;
  private queryCache: Map<string, QueryResult> = new Map();
  private startTime: number = Date.now();
  private queryCount: number = 0;
  
  constructor(config?: Partial<AppConfig>) {
    // Initialize configuration
    this.configManager = new ConfigManager(config);
    const appConfig = this.configManager.getConfig();
    
    // Initialize logger with configuration
    this.logger = createLogger('LocalCultureAssistant', {
      level: this.mapLogLevel(appConfig.logLevel),
      logToFile: appConfig.logToFile,
      logFilePath: appConfig.logFilePath,
      colorOutput: appConfig.colorOutput,
      includeTimestamp: true,
      includeContext: true
    });
    
    this.logger.info('Initializing Local Culture Assistant', {
      config: appConfig
    });
    
    // Initialize core components
    this.contextManager = new ContextManager();
    this.queryProcessor = new QueryProcessor();
    this.knowledgeMatcher = new KnowledgeMatcher();
    this.responseGenerator = new ResponseGenerator();
    
    // Initialize specialized cultural domain handlers
    this.customsHandler = new CustomsHandler();
    this.transportationHandler = new TransportationHandler();
    this.socialBehaviorGuide = new SocialBehaviorGuide();
    
    this.logger.info('Local Culture Assistant initialized successfully');
  }
  
  /**
   * Load a region context from file
   */
  async loadRegion(filePath: string): Promise<void> {
    const endTimer = this.logger.time('loadRegion');
    
    try {
      this.logger.info(`Loading region from: ${filePath}`);
      
      // Load and validate context
      this.currentRegion = this.contextManager.loadContext(filePath);
      const validation = this.contextManager.validateContext(this.currentRegion);
      
      if (!validation.isValid) {
        this.logger.warn('Context validation issues found', {
          errors: validation.errors,
          warnings: validation.warnings
        });
      }
      
      // Configure components with new region
      this.knowledgeMatcher.setRegionProfile(this.currentRegion);
      this.responseGenerator.setRegionProfile(this.currentRegion);
      
      // Configure specialized handlers with new region
      this.customsHandler.setRegionProfile(this.currentRegion);
      this.transportationHandler.setRegionProfile(this.currentRegion);
      this.socialBehaviorGuide.setRegionProfile(this.currentRegion);
      
      // Clear cache when region changes
      this.clearCache();
      
      this.logger.info(`Successfully loaded region: ${this.currentRegion.name}`, {
        slangTerms: Object.keys(this.currentRegion.slang).length,
        dishes: this.currentRegion.food.dishes.length,
        neighborhoods: this.currentRegion.geography.neighborhoods.length
      });
      
    } catch (error) {
      this.logger.error('Failed to load region', error);
      throw error;
    } finally {
      endTimer();
    }
  }
  
  /**
   * Process a cultural query and return formatted response
   */
  async processQuery(query: string): Promise<QueryResult> {
    const startTime = Date.now();
    const endTimer = this.logger.time('processQuery');
    
    try {
      this.logger.debug(`Processing query: "${query}"`);
      
      // Validate inputs
      if (!query || query.trim() === '') {
        throw new Error('Query cannot be empty');
      }
      
      if (!this.currentRegion) {
        throw new Error('No region loaded. Please load a region first.');
      }
      
      const config = this.configManager.getConfig();
      
      // Check query length
      if (query.length > config.maxQueryLength) {
        throw new Error(`Query too long. Maximum length: ${config.maxQueryLength} characters`);
      }
      
      // Check cache first
      const cacheKey = this.generateCacheKey(query);
      if (config.cacheEnabled && this.queryCache.has(cacheKey)) {
        this.logger.debug('Returning cached result');
        const cachedResult = this.queryCache.get(cacheKey)!;
        return {
          ...cachedResult,
          processingTime: Date.now() - startTime
        };
      }
      
      // Process query with timeout
      const result = await this.processQueryWithTimeout(query, config.queryTimeout);
      
      // Cache result if enabled
      if (config.cacheEnabled) {
        this.cacheResult(cacheKey, result);
      }
      
      this.queryCount++;
      this.logger.info('Query processed successfully', {
        query: query.substring(0, 50) + (query.length > 50 ? '...' : ''),
        confidence: result.confidence,
        processingTime: result.processingTime
      });
      
      return result;
      
    } catch (error) {
      this.logger.error('Query processing failed', error);
      throw error;
    } finally {
      endTimer();
    }
  }
  
  /**
   * Get available regions from context directory
   */
  getAvailableRegions(): string[] {
    const config = this.configManager.getConfig();
    
    try {
      const regions = this.contextManager.getAvailableRegionsWithMetadata(config.contextDirectory);
      return regions.map(r => r.name);
    } catch (error) {
      this.logger.error('Failed to get available regions', error);
      return [];
    }
  }
  
  /**
   * Get current assistant status
   */
  getStatus(): AssistantStatus {
    return {
      isReady: this.currentRegion !== null,
      currentRegion: this.currentRegion?.name || null,
      availableRegions: this.getAvailableRegions(),
      totalQueries: this.queryCount,
      uptime: Date.now() - this.startTime
    };
  }
  
  /**
   * Update configuration
   */
  updateConfig(updates: Partial<AppConfig>): void {
    this.logger.info('Updating configuration', updates);
    
    this.configManager.updateConfig(updates);
    const newConfig = this.configManager.getConfig();
    
    // Update logger configuration
    this.logger.updateConfig({
      level: this.mapLogLevel(newConfig.logLevel),
      logToFile: newConfig.logToFile,
      logFilePath: newConfig.logFilePath,
      colorOutput: newConfig.colorOutput
    });
    
    // Clear cache if cache settings changed
    if ('cacheEnabled' in updates || 'maxCacheSize' in updates) {
      this.clearCache();
    }
    
    this.logger.info('Configuration updated successfully');
  }
  
  /**
   * Get current configuration
   */
  getConfig(): AppConfig {
    return this.configManager.getConfig();
  }
  
  /**
   * Clear query cache
   */
  clearCache(): void {
    this.queryCache.clear();
    this.logger.debug('Query cache cleared');
  }
  
  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; maxSize: number; hitRate: number } {
    const config = this.configManager.getConfig();
    return {
      size: this.queryCache.size,
      maxSize: config.maxCacheSize,
      hitRate: this.queryCount > 0 ? (this.queryCache.size / this.queryCount) : 0
    };
  }
  
  /**
   * Process query with timeout protection
   */
  private async processQueryWithTimeout(query: string, timeout: number): Promise<QueryResult> {
    return new Promise(async (resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`Query processing timed out after ${timeout}ms`));
      }, timeout);
      
      try {
        const startTime = Date.now();
        
        // Analyze query
        const queryAnalysis = this.queryProcessor.processQuery(query);
        this.logger.debug('Query analysis completed', {
          category: queryAnalysis.category,
          confidence: queryAnalysis.confidence,
          keywords: queryAnalysis.keywords
        });
        
        // Get relevant information using specialized handlers
        let translations, recommendations, locationInfo, customsGuidance, transportationGuidance;
        
        switch (queryAnalysis.category) {
          case 'slang':
            const slangTerms = this.extractSlangTerms(query, queryAnalysis.keywords);
            translations = slangTerms.map(term => this.knowledgeMatcher.findSlangTranslation(term))
                                   .filter(t => t !== null);
            break;
            
          case 'geography':
            const locationTerms = this.extractLocationTerms(query, queryAnalysis.keywords);
            locationInfo = locationTerms.flatMap(term => this.knowledgeMatcher.searchGeography(term));
            break;
            
          case 'customs':
            // Use specialized customs handler
            customsGuidance = this.customsHandler.processCustomsQuery(queryAnalysis);
            recommendations = this.knowledgeMatcher.getRecommendations(
              queryAnalysis.category as any,
              queryAnalysis.keywords
            );
            break;
            
          case 'transportation':
            // Use specialized transportation handler
            transportationGuidance = this.transportationHandler.processTransportationQuery(queryAnalysis);
            recommendations = this.knowledgeMatcher.getRecommendations(
              queryAnalysis.category as any,
              queryAnalysis.keywords
            );
            break;
            
          default:
            recommendations = this.knowledgeMatcher.getRecommendations(
              queryAnalysis.category as any,
              queryAnalysis.keywords
            );
            break;
        }
        
        // Generate response
        const response = this.responseGenerator.formatResponse(
          queryAnalysis,
          translations,
          recommendations,
          locationInfo,
          customsGuidance,
          transportationGuidance
        );
        
        const processingTime = Date.now() - startTime;
        
        const result: QueryResult = {
          query,
          response: response.content,
          culturalContext: response.culturalContext,
          confidence: queryAnalysis.confidence,
          processingTime,
          region: this.currentRegion!.name
        };
        
        clearTimeout(timeoutId);
        resolve(result);
        
      } catch (error) {
        clearTimeout(timeoutId);
        reject(error);
      }
    });
  }
  
  /**
   * Generate cache key for query
   */
  private generateCacheKey(query: string): string {
    const regionName = this.currentRegion?.name || 'no-region';
    return `${regionName}:${query.toLowerCase().trim()}`;
  }
  
  /**
   * Cache query result
   */
  private cacheResult(key: string, result: QueryResult): void {
    const config = this.configManager.getConfig();
    
    // Remove oldest entries if cache is full
    if (this.queryCache.size >= config.maxCacheSize) {
      const firstKey = this.queryCache.keys().next().value;
      if (firstKey) {
        this.queryCache.delete(firstKey);
      }
    }
    
    this.queryCache.set(key, result);
    this.logger.debug(`Cached result for key: ${key}`);
  }
  
  /**
   * Extract slang terms from query
   */
  private extractSlangTerms(query: string, keywords: string[]): string[] {
    // Look for quoted terms
    const quotedTerms = query.match(/"([^"]+)"|'([^']+)'/g);
    if (quotedTerms) {
      return quotedTerms.map(term => term.replace(/['"]/g, ''));
    }
    
    // Look for terms after "what does" patterns
    const whatDoesMatch = query.match(/what does (.+?) mean/i);
    if (whatDoesMatch) {
      return [whatDoesMatch[1].trim()];
    }
    
    // Fall back to keywords
    const commonWords = new Set(['what', 'does', 'mean', 'is', 'the', 'meaning', 'of']);
    return keywords.filter(keyword => 
      keyword.length > 2 && 
      !commonWords.has(keyword.toLowerCase())
    ).slice(0, 3);
  }
  
  /**
   * Extract location terms from query
   */
  private extractLocationTerms(query: string, keywords: string[]): string[] {
    const whereIsMatch = query.match(/where is (.+?)(?:\?|$)/i);
    if (whereIsMatch) {
      return [whereIsMatch[1].trim()];
    }
    
    const aboutMatch = query.match(/about (.+?)(?:\?|$)/i);
    if (aboutMatch) {
      return [aboutMatch[1].trim()];
    }
    
    return keywords.filter(keyword => keyword.length > 3).slice(0, 2);
  }
  
  /**
   * Map string log level to enum
   */
  private mapLogLevel(level: string): LogLevel {
    switch (level.toLowerCase()) {
      case 'debug': return LogLevel.DEBUG;
      case 'info': return LogLevel.INFO;
      case 'warn': return LogLevel.WARN;
      case 'error': return LogLevel.ERROR;
      default: return LogLevel.INFO;
    }
  }
}