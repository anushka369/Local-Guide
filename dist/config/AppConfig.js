"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigManager = exports.DEFAULT_CONFIG = void 0;
/**
 * Default application configuration
 */
exports.DEFAULT_CONFIG = {
    // Context file settings
    contextDirectory: './contexts',
    autoReload: true,
    // Query processing settings
    maxQueryLength: 500,
    queryTimeout: 5000,
    // Response settings
    maxRecommendations: 5,
    includeExamples: true,
    verboseResponses: false,
    // Logging settings
    logLevel: 'info',
    logToFile: false,
    logFilePath: './logs/app.log',
    // CLI settings
    promptSymbol: '> ',
    showWelcome: true,
    colorOutput: true,
    // Performance settings
    cacheEnabled: true,
    maxCacheSize: 100
};
/**
 * Configuration manager for loading and validating app settings
 */
class ConfigManager {
    constructor(customConfig) {
        this.config = { ...exports.DEFAULT_CONFIG, ...customConfig };
        this.validateConfig();
    }
    /**
     * Get the current configuration
     */
    getConfig() {
        return { ...this.config };
    }
    /**
     * Update configuration with new values
     */
    updateConfig(updates) {
        this.config = { ...this.config, ...updates };
        this.validateConfig();
    }
    /**
     * Load configuration from file
     */
    static loadFromFile(filePath) {
        try {
            const fs = require('fs');
            const configData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            return new ConfigManager(configData);
        }
        catch (error) {
            console.warn(`Could not load config from ${filePath}, using defaults`);
            return new ConfigManager();
        }
    }
    /**
     * Save configuration to file
     */
    saveToFile(filePath) {
        try {
            const fs = require('fs');
            const path = require('path');
            // Ensure directory exists
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(filePath, JSON.stringify(this.config, null, 2));
        }
        catch (error) {
            console.error(`Could not save config to ${filePath}:`, error);
        }
    }
    /**
     * Validate configuration values
     */
    validateConfig() {
        if (this.config.maxQueryLength < 1) {
            throw new Error('maxQueryLength must be positive');
        }
        if (this.config.queryTimeout < 100) {
            throw new Error('queryTimeout must be at least 100ms');
        }
        if (this.config.maxRecommendations < 1) {
            throw new Error('maxRecommendations must be positive');
        }
        if (this.config.maxCacheSize < 0) {
            throw new Error('maxCacheSize cannot be negative');
        }
        const validLogLevels = ['debug', 'info', 'warn', 'error'];
        if (!validLogLevels.includes(this.config.logLevel)) {
            throw new Error(`logLevel must be one of: ${validLogLevels.join(', ')}`);
        }
    }
}
exports.ConfigManager = ConfigManager;
//# sourceMappingURL=AppConfig.js.map