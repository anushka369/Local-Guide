// Main entry point for the Local Culture Assistant
export * from './models';
export * from './services';
export * from './cli';
export * from './config/AppConfig';
export * from './utils/Logger';
export * from './LocalCultureAssistant';

// For CLI usage
import { CLIInterface } from './cli/CLIInterface';
import { ConfigManager } from './config/AppConfig';

if (require.main === module) {
  // Parse command line arguments
  const args = process.argv.slice(2);
  let configPath: string | undefined;
  let contextDir: string | undefined;
  let logLevel: string | undefined;
  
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
  let configManager: ConfigManager;
  if (configPath) {
    configManager = ConfigManager.loadFromFile(configPath);
  } else {
    configManager = new ConfigManager();
  }
  
  // Apply command line overrides
  const configUpdates: any = {};
  if (contextDir) configUpdates.contextDirectory = contextDir;
  if (logLevel) configUpdates.logLevel = logLevel;
  
  if (Object.keys(configUpdates).length > 0) {
    configManager.updateConfig(configUpdates);
  }
  
  const cli = new CLIInterface(configManager.getConfig());
  cli.start().catch(error => {
    console.error('Error starting CLI:', error);
    process.exit(1);
  });
}