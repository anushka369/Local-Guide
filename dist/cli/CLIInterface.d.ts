import { AppConfig } from '../config/AppConfig';
export declare class CLIInterface {
    private assistant;
    private rl;
    private contextDir;
    private fileWatcher;
    private logger;
    constructor(config?: Partial<AppConfig>);
    /**
     * Start the CLI application
     */
    start(): Promise<void>;
    /**
     * Display welcome message and help information
     */
    private displayWelcome;
    /**
     * Display help information
     */
    private displayHelp;
    /**
     * Select a region to work with with enhanced error handling
     */
    private selectRegion;
    /**
     * Load a specific region with comprehensive error handling
     */
    private loadRegion;
    /**
     * Set up file watcher for hot-reloading
     */
    private setupFileWatcher;
    /**
     * Reload the current region context with enhanced error handling
     */
    private reloadCurrentRegion;
    /**
     * Start the interactive query processing loop
     */
    private startQueryLoop;
    /**
     * Handle special commands
     */
    private handleCommand;
    /**
     * List available regions
     */
    private listRegions;
    /**
     * Process a cultural query with comprehensive error handling
     */
    private processQuery;
    /**
     * Extract potential slang terms from query
     */
    private extractSlangTerms;
    /**
     * Extract location terms from query
     */
    private extractLocationTerms;
    /**
     * Display the formatted response
     */
    private displayResponse;
    /**
     * Display application status
     */
    private displayStatus;
    /**
     * Display current configuration
     */
    private displayConfig;
    /**
     * Display cache statistics
     */
    private displayCacheStats;
    /**
     * Prompt user for input
     */
    private promptUser;
    /**
     * Clean up resources
     */
    private cleanup;
}
//# sourceMappingURL=CLIInterface.d.ts.map