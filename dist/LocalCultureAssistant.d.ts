import { AppConfig } from './config/AppConfig';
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
export declare class LocalCultureAssistant {
    private contextManager;
    private queryProcessor;
    private knowledgeMatcher;
    private responseGenerator;
    private customsHandler;
    private transportationHandler;
    private socialBehaviorGuide;
    private configManager;
    private logger;
    private currentRegion;
    private queryCache;
    private startTime;
    private queryCount;
    constructor(config?: Partial<AppConfig>);
    /**
     * Load a region context from file
     */
    loadRegion(filePath: string): Promise<void>;
    /**
     * Process a cultural query and return formatted response
     */
    processQuery(query: string): Promise<QueryResult>;
    /**
     * Get available regions from context directory
     */
    getAvailableRegions(): string[];
    /**
     * Get current assistant status
     */
    getStatus(): AssistantStatus;
    /**
     * Update configuration
     */
    updateConfig(updates: Partial<AppConfig>): void;
    /**
     * Get current configuration
     */
    getConfig(): AppConfig;
    /**
     * Clear query cache
     */
    clearCache(): void;
    /**
     * Get cache statistics
     */
    getCacheStats(): {
        size: number;
        maxSize: number;
        hitRate: number;
    };
    /**
     * Process query with timeout protection
     */
    private processQueryWithTimeout;
    /**
     * Generate cache key for query
     */
    private generateCacheKey;
    /**
     * Cache query result
     */
    private cacheResult;
    /**
     * Extract slang terms from query
     */
    private extractSlangTerms;
    /**
     * Extract location terms from query
     */
    private extractLocationTerms;
    /**
     * Map string log level to enum
     */
    private mapLogLevel;
}
//# sourceMappingURL=LocalCultureAssistant.d.ts.map