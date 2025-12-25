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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
// Main entry point for the Local Culture Assistant
__exportStar(require("./models"), exports);
__exportStar(require("./services"), exports);
__exportStar(require("./cli"), exports);
__exportStar(require("./config/AppConfig"), exports);
__exportStar(require("./utils/Logger"), exports);
__exportStar(require("./LocalCultureAssistant"), exports);
// For CLI usage
const CLIInterface_1 = require("./cli/CLIInterface");
const AppConfig_1 = require("./config/AppConfig");
if (require.main === module) {
    // Parse command line arguments
    const args = process.argv.slice(2);
    let configPath;
    let contextDir;
    let logLevel;
    for (let i = 0; i < args.length; i++) {
        switch (args[i]) {
            case '--config':
                configPath = args[++i];
                break;
            case '--contexts':
                contextDir = args[++i];
                break;
            case '--log-level':
                logLevel = args[++i];
                break;
            case '--help':
                console.log('Local Culture Assistant');
                console.log('Usage: npm start [options]');
                console.log('');
                console.log('Options:');
                console.log('  --config <path>     Load configuration from file');
                console.log('  --contexts <dir>    Set context directory');
                console.log('  --log-level <level> Set log level (debug, info, warn, error)');
                console.log('  --help              Show this help message');
                process.exit(0);
        }
    }
    // Load configuration
    let configManager;
    if (configPath) {
        configManager = AppConfig_1.ConfigManager.loadFromFile(configPath);
    }
    else {
        configManager = new AppConfig_1.ConfigManager();
    }
    // Apply command line overrides
    const configUpdates = {};
    if (contextDir)
        configUpdates.contextDirectory = contextDir;
    if (logLevel)
        configUpdates.logLevel = logLevel;
    if (Object.keys(configUpdates).length > 0) {
        configManager.updateConfig(configUpdates);
    }
    const cli = new CLIInterface_1.CLIInterface(configManager.getConfig());
    cli.start().catch(error => {
        console.error('Error starting CLI:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=index.js.map