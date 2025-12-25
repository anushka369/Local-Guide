import * as fs from 'fs';
import * as path from 'path';

/**
 * Log levels in order of severity
 */
export enum LogLevel {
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
export class Logger {
  private config: LoggerConfig;
  private context: string;
  
  constructor(context: string = 'App', config: Partial<LoggerConfig> = {}) {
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
  child(context: string): Logger {
    return new Logger(`${this.context}:${context}`, this.config);
  }
  
  /**
   * Log debug message
   */
  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, data);
  }
  
  /**
   * Log info message
   */
  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, message, data);
  }
  
  /**
   * Log warning message
   */
  warn(message: string, data?: any): void {
    this.log(LogLevel.WARN, message, data);
  }
  
  /**
   * Log error message
   */
  error(message: string, error?: Error | any): void {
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
  time(label: string): () => void {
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
  trace<T>(methodName: string, fn: () => T): T {
    this.debug(`Entering ${methodName}`);
    try {
      const result = fn();
      this.debug(`Exiting ${methodName}`);
      return result;
    } catch (error) {
      this.error(`Error in ${methodName}`, error);
      throw error;
    }
  }
  
  /**
   * Log async method entry and exit
   */
  async traceAsync<T>(methodName: string, fn: () => Promise<T>): Promise<T> {
    this.debug(`Entering ${methodName}`);
    try {
      const result = await fn();
      this.debug(`Exiting ${methodName}`);
      return result;
    } catch (error) {
      this.error(`Error in ${methodName}`, error);
      throw error;
    }
  }
  
  /**
   * Core logging method
   */
  private log(level: LogLevel, message: string, data?: any): void {
    if (level < this.config.level) {
      return;
    }
    
    const entry: LogEntry = {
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
  private outputToConsole(entry: LogEntry): void {
    const parts: string[] = [];
    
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
  private outputToFile(entry: LogEntry): void {
    try {
      const timestamp = entry.timestamp.toISOString();
      const level = LogLevel[entry.level];
      const context = entry.context || '';
      const data = entry.data ? ` | Data: ${JSON.stringify(entry.data)}` : '';
      
      const logLine = `${timestamp} [${level}] [${context}] ${entry.message}${data}\n`;
      
      fs.appendFileSync(this.config.logFilePath, logLine);
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }
  
  /**
   * Format log level for display
   */
  private formatLevel(level: LogLevel): string {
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
      [LogLevel.INFO]: '\x1b[32m',  // Green
      [LogLevel.WARN]: '\x1b[33m',  // Yellow
      [LogLevel.ERROR]: '\x1b[31m'  // Red
    };
    
    const reset = '\x1b[0m';
    return `${colors[level]}[${name}]${reset}`;
  }
  
  /**
   * Ensure log directory exists
   */
  private ensureLogDirectory(): void {
    try {
      const logDir = path.dirname(this.config.logFilePath);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
    } catch (error) {
      console.error('Failed to create log directory:', error);
    }
  }
  
  /**
   * Update logger configuration
   */
  updateConfig(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (this.config.logToFile) {
      this.ensureLogDirectory();
    }
  }
}

/**
 * Global logger instance
 */
export const logger = new Logger('LocalCultureAssistant');

/**
 * Create logger with specific context
 */
export function createLogger(context: string, config?: Partial<LoggerConfig>): Logger {
  return new Logger(context, config);
}