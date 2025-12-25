/**
 * Log levels in order of severity
 */
export declare enum LogLevel {
    DEBUG = 0,
    INFO = 1,
    WARN = 2,
    ERROR = 3
}
/**
 * Log entry interface
 */
export interface LogEntry {
    timestamp: Date;
    level: LogLevel;
    message: string;
    context?: string;
    data?: any;
}
/**
 * Logger configuration
 */
export interface LoggerConfig {
    level: LogLevel;
    logToFile: boolean;
    logFilePath: string;
    colorOutput: boolean;
    includeTimestamp: boolean;
    includeContext: boolean;
}
/**
 * Comprehensive logging system for the Local Culture Assistant
 */
export declare class Logger {
    private config;
    private context;
    constructor(context?: string, config?: Partial<LoggerConfig>);
    /**
     * Create a child logger with a specific context
     */
    child(context: string): Logger;
    /**
     * Log debug message
     */
    debug(message: string, data?: any): void;
    /**
     * Log info message
     */
    info(message: string, data?: any): void;
    /**
     * Log warning message
     */
    warn(message: string, data?: any): void;
    /**
     * Log error message
     */
    error(message: string, error?: Error | any): void;
    /**
     * Log performance timing
     */
    time(label: string): () => void;
    /**
     * Log method entry and exit
     */
    trace<T>(methodName: string, fn: () => T): T;
    /**
     * Log async method entry and exit
     */
    traceAsync<T>(methodName: string, fn: () => Promise<T>): Promise<T>;
    /**
     * Core logging method
     */
    private log;
    /**
     * Output log entry to console with formatting
     */
    private outputToConsole;
    /**
     * Output log entry to file
     */
    private outputToFile;
    /**
     * Format log level for display
     */
    private formatLevel;
    /**
     * Ensure log directory exists
     */
    private ensureLogDirectory;
    /**
     * Update logger configuration
     */
    updateConfig(config: Partial<LoggerConfig>): void;
}
/**
 * Global logger instance
 */
export declare const logger: Logger;
/**
 * Create logger with specific context
 */
export declare function createLogger(context: string, config?: Partial<LoggerConfig>): Logger;
//# sourceMappingURL=Logger.d.ts.map