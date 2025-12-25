/**
 * Application configuration interface and default settings
 */
export interface AppConfig {
    contextDirectory: string;
    autoReload: boolean;
    maxQueryLength: number;
    queryTimeout: number;
    maxRecommendations: number;
    includeExamples: boolean;
    verboseResponses: boolean;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
    logToFile: boolean;
    logFilePath: string;
    promptSymbol: string;
    showWelcome: boolean;
    colorOutput: boolean;
    cacheEnabled: boolean;
    maxCacheSize: number;
}
/**
 * Default application configuration
 */
export declare const DEFAULT_CONFIG: AppConfig;
/**
 * Configuration manager for loading and validating app settings
 */
export declare class ConfigManager {
    private config;
    constructor(customConfig?: Partial<AppConfig>);
    /**
     * Get the current configuration
     */
    getConfig(): AppConfig;
    /**
     * Update configuration with new values
     */
    updateConfig(updates: Partial<AppConfig>): void;
    /**
     * Load configuration from file
     */
    static loadFromFile(filePath: string): ConfigManager;
    /**
     * Save configuration to file
     */
    saveToFile(filePath: string): void;
    /**
     * Validate configuration values
     */
    private validateConfig;
}
//# sourceMappingURL=AppConfig.d.ts.map