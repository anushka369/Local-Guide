"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = exports.Logger = exports.LogLevel = void 0;
exports.createLogger = createLogger;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Log levels in order of severity
 */
var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
})(LogLevel || (exports.LogLevel = LogLevel = {}));
/**
 * Comprehensive logging system for the Local Culture Assistant
 */
class Logger {
    constructor(context = 'App', config = {}) {
        this.context = context;
        this.config = {
            level: LogLevel.INFO,
            logToFile: false,
            logFilePath: './logs/app.log',
            colorOutput: true,
            includeTimestamp: true,
            includeContext: true,
            ...config
        };
        // Ensure log directory exists if logging to file
        if (this.config.logToFile) {
            this.ensureLogDirectory();
        }
    }
    /**
     * Create a child logger with a specific context
     */
    child(context) {
        return new Logger(`${this.context}:${context}`, this.config);
    }
    /**
     * Log debug message
     */
    debug(message, data) {
        this.log(LogLevel.DEBUG, message, data);
    }
    /**
     * Log info message
     */
    info(message, data) {
        this.log(LogLevel.INFO, message, data);
    }
    /**
     * Log warning message
     */
    warn(message, data) {
        this.log(LogLevel.WARN, message, data);
    }
    /**
     * Log error message
     */
    error(message, error) {
        const errorData = error instanceof Error ? {
            name: error.name,
            message: error.message,
            stack: error.stack
        } : error;
        this.log(LogLevel.ERROR, message, errorData);
    }
    /**
     * Log performance timing
     */
    time(label) {
        const start = Date.now();
        this.debug(`Timer started: ${label}`);
        return () => {
            const duration = Date.now() - start;
            this.debug(`Timer finished: ${label} (${duration}ms)`);
        };
    }
    /**
     * Log method entry and exit
     */
    trace(methodName, fn) {
        this.debug(`Entering ${methodName}`);
        try {
            const result = fn();
            this.debug(`Exiting ${methodName}`);
            return result;
        }
        catch (error) {
            this.error(`Error in ${methodName}`, error);
            throw error;
        }
    }
    /**
     * Log async method entry and exit
     */
    async traceAsync(methodName, fn) {
        this.debug(`Entering ${methodName}`);
        try {
            const result = await fn();
            this.debug(`Exiting ${methodName}`);
            return result;
        }
        catch (error) {
            this.error(`Error in ${methodName}`, error);
            throw error;
        }
    }
    /**
     * Core logging method
     */
    log(level, message, data) {
        if (level < this.config.level) {
            return;
        }
        const entry = {
            timestamp: new Date(),
            level,
            message,
            context: this.context,
            data
        };
        // Output to console
        this.outputToConsole(entry);
        // Output to file if configured
        if (this.config.logToFile) {
            this.outputToFile(entry);
        }
    }
    /**
     * Output log entry to console with formatting
     */
    outputToConsole(entry) {
        const parts = [];
        // Timestamp
        if (this.config.includeTimestamp) {
            const timestamp = entry.timestamp.toISOString().replace('T', ' ').slice(0, 19);
            parts.push(`[${timestamp}]`);
        }
        // Level
        const levelStr = this.formatLevel(entry.level);
        parts.push(levelStr);
        // Context
        if (this.config.includeContext && entry.context) {
            parts.push(`[${entry.context}]`);
        }
        // Message
        parts.push(entry.message);
        const logLine = parts.join(' ');
        // Output with appropriate console method
        switch (entry.level) {
            case LogLevel.DEBUG:
                console.debug(logLine);
                break;
            case LogLevel.INFO:
                console.info(logLine);
                break;
            case LogLevel.WARN:
                console.warn(logLine);
                break;
            case LogLevel.ERROR:
                console.error(logLine);
                break;
        }
        // Output data if present
        if (entry.data !== undefined) {
            console.log('  Data:', entry.data);
        }
    }
    /**
     * Output log entry to file
     */
    outputToFile(entry) {
        try {
            const timestamp = entry.timestamp.toISOString();
            const level = LogLevel[entry.level];
            const context = entry.context || '';
            const data = entry.data ? ` | Data: ${JSON.stringify(entry.data)}` : '';
            const logLine = `${timestamp} [${level}] [${context}] ${entry.message}${data}\n`;
            fs.appendFileSync(this.config.logFilePath, logLine);
        }
        catch (error) {
            console.error('Failed to write to log file:', error);
        }
    }
    /**
     * Format log level for display
     */
    formatLevel(level) {
        const levelNames = {
            [LogLevel.DEBUG]: 'DEBUG',
            [LogLevel.INFO]: 'INFO',
            [LogLevel.WARN]: 'WARN',
            [LogLevel.ERROR]: 'ERROR'
        };
        const name = levelNames[level];
        if (!this.config.colorOutput) {
            return `[${name}]`;
        }
        // Add colors for console output
        const colors = {
            [LogLevel.DEBUG]: '\x1b[36m', // Cyan
            [LogLevel.INFO]: '\x1b[32m', // Green
            [LogLevel.WARN]: '\x1b[33m', // Yellow
            [LogLevel.ERROR]: '\x1b[31m' // Red
        };
        const reset = '\x1b[0m';
        return `${colors[level]}[${name}]${reset}`;
    }
    /**
     * Ensure log directory exists
     */
    ensureLogDirectory() {
        try {
            const logDir = path.dirname(this.config.logFilePath);
            if (!fs.existsSync(logDir)) {
                fs.mkdirSync(logDir, { recursive: true });
            }
        }
        catch (error) {
            console.error('Failed to create log directory:', error);
        }
    }
    /**
     * Update logger configuration
     */
    updateConfig(config) {
        this.config = { ...this.config, ...config };
        if (this.config.logToFile) {
            this.ensureLogDirectory();
        }
    }
}
exports.Logger = Logger;
/**
 * Global logger instance
 */
exports.logger = new Logger('LocalCultureAssistant');
/**
 * Create logger with specific context
 */
function createLogger(context, config) {
    return new Logger(context, config);
}
//# sourceMappingURL=Logger.js.map