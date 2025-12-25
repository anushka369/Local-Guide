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
exports.CLIInterface = void 0;
const readline = __importStar(require("readline"));
const fs = __importStar(require("fs"));
const LocalCultureAssistant_1 = require("../LocalCultureAssistant");
const Logger_1 = require("../utils/Logger");
class CLIInterface {
    constructor(config) {
        this.contextDir = './contexts';
        this.fileWatcher = null;
        this.logger = (0, Logger_1.createLogger)('CLI');
        this.assistant = new LocalCultureAssistant_1.LocalCultureAssistant(config);
        const appConfig = this.assistant.getConfig();
        this.contextDir = appConfig.contextDirectory;
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
            prompt: appConfig.promptSymbol
        });
        this.logger.info('CLI Interface initialized');
    }
    /**
     * Start the CLI application
     */
    async start() {
        const config = this.assistant.getConfig();
        if (config.showWelcome) {
            this.displayWelcome();
        }
        await this.selectRegion();
        this.startQueryLoop();
    }
    /**
     * Display welcome message and help information
     */
    displayWelcome() {
        console.log('\n🌍 Welcome to Local Culture Assistant!');
        console.log('=====================================');
        console.log('Get culturally-aware recommendations and translations for your region.');
        console.log('\nAvailable commands:');
        console.log('  help     - Show this help message');
        console.log('  regions  - List available regions');
        console.log('  switch   - Switch to a different region');
        console.log('  reload   - Reload the current region context');
        console.log('  status   - Show application status');
        console.log('  config   - Show current configuration');
        console.log('  cache    - Show cache statistics');
        console.log('  quit     - Exit the application');
        console.log('\nJust type your question to get started!\n');
    }
    /**
     * Display help information
     */
    displayHelp() {
        console.log('\n📖 Local Culture Assistant Help');
        console.log('===============================');
        console.log('\n🎯 What you can ask:');
        console.log('  • Slang translations: "What does \'hella\' mean?"');
        console.log('  • Food recommendations: "Where should I eat?"');
        console.log('  • Local places: "Tell me about Mission District"');
        console.log('  • Cultural customs: "What\'s appropriate to wear?"');
        console.log('  • Transportation: "How do I use public transit?"');
        console.log('\n⚡ Commands:');
        console.log('  help     - Show this help message');
        console.log('  regions  - List all available regions');
        console.log('  switch   - Change to a different region');
        console.log('  reload   - Reload current region data');
        console.log('  status   - Show application status and statistics');
        console.log('  config   - Display current configuration');
        console.log('  cache    - Show cache statistics');
        console.log('  quit     - Exit the application');
        const status = this.assistant.getStatus();
        if (status.currentRegion) {
            console.log(`\n🌍 Current region: ${status.currentRegion}`);
        }
        console.log('\n💡 Tips:');
        console.log('  • Be specific in your questions for better results');
        console.log('  • Context files are automatically reloaded when changed');
        console.log('  • Ask about local slang, food, places, or customs');
        console.log('  • Use quotes around slang terms for better recognition');
        console.log('');
    }
    /**
     * Select a region to work with with enhanced error handling
     */
    async selectRegion() {
        try {
            const availableRegions = this.assistant.getAvailableRegions();
            if (availableRegions.length === 0) {
                console.log('❌ No context files found in ./contexts directory.');
                console.log('');
                console.log('💡 To get started:');
                console.log('   1. Create a ./contexts directory');
                console.log('   2. Add .md files with cultural information');
                console.log('   3. See examples in the examples/context-examples folder');
                console.log('');
                console.log('📖 Example context file format:');
                console.log('   ---');
                console.log('   region: "Your Region Name"');
                console.log('   description: "Brief description"');
                console.log('   ---');
                console.log('   # Your Region Culture Guide');
                console.log('   ## Slang');
                console.log('   - **term**: definition (usage: casual)');
                console.log('');
                process.exit(1);
            }
            console.log('\n📍 Available regions:');
            availableRegions.forEach((region, index) => {
                console.log(`  ${index + 1}. ${region}`);
            });
            const selection = await this.promptUser('\nSelect a region (number or name): ');
            if (!selection || selection.trim() === '') {
                console.log('❌ No selection made. Please try again.');
                await this.selectRegion();
                return;
            }
            let selectedRegion;
            const selectionNum = parseInt(selection.trim());
            if (!isNaN(selectionNum) && selectionNum >= 1 && selectionNum <= availableRegions.length) {
                selectedRegion = availableRegions[selectionNum - 1];
            }
            else {
                // Try to find by name (case-insensitive partial match)
                const searchTerm = selection.toLowerCase().trim();
                selectedRegion = availableRegions.find(r => r.toLowerCase().includes(searchTerm) ||
                    searchTerm.includes(r.toLowerCase()));
            }
            if (!selectedRegion) {
                console.log('❌ Invalid selection. Please try again.');
                console.log('💡 You can enter:');
                console.log(`   • A number (1-${availableRegions.length})`);
                console.log('   • Part of a region name');
                console.log('');
                await this.selectRegion();
                return;
            }
            await this.loadRegion(selectedRegion);
        }
        catch (error) {
            console.log(`❌ Error during region selection: ${error.message}`);
            console.log('💡 Please check your contexts directory and try again.');
            process.exit(1);
        }
    }
    /**
     * Load a specific region with comprehensive error handling
     */
    async loadRegion(regionName) {
        try {
            console.log(`\n🔄 Loading region: ${regionName}...`);
            // Find the context file for this region
            const config = this.assistant.getConfig();
            const fs = require('fs');
            const path = require('path');
            const contextFiles = fs.readdirSync(config.contextDirectory)
                .filter((file) => file.endsWith('.md'))
                .map((file) => path.join(config.contextDirectory, file));
            let regionFile = null;
            for (const filePath of contextFiles) {
                try {
                    const content = fs.readFileSync(filePath, 'utf8');
                    if (content.includes(`region: "${regionName}"`)) {
                        regionFile = filePath;
                        break;
                    }
                }
                catch (error) {
                    // Skip files that can't be read
                    continue;
                }
            }
            if (!regionFile) {
                throw new Error(`Could not find context file for region: ${regionName}`);
            }
            await this.assistant.loadRegion(regionFile);
            console.log(`✅ Loaded region: ${regionName}`);
            // Set up file watching for hot-reloading
            this.setupFileWatcher(regionFile);
        }
        catch (error) {
            console.log(`❌ Error loading region: ${error.message}`);
            // Provide helpful suggestions based on error type
            if (error.message.includes('not found')) {
                console.log('💡 Suggestions:');
                console.log('   • Check if the file path is correct');
                console.log('   • Ensure the file exists and is readable');
                console.log('   • Try refreshing the region list');
            }
            else if (error.message.includes('Permission denied')) {
                console.log('💡 Suggestions:');
                console.log('   • Check file permissions');
                console.log('   • Try running with appropriate permissions');
            }
            else if (error.message.includes('parse')) {
                console.log('💡 Suggestions:');
                console.log('   • Check the YAML frontmatter format');
                console.log('   • Ensure proper markdown structure');
                console.log('   • Validate the file content');
            }
            console.log('');
            await this.selectRegion();
        }
    }
    /**
     * Set up file watcher for hot-reloading
     */
    setupFileWatcher(filePath) {
        if (this.fileWatcher) {
            this.fileWatcher.close();
        }
        try {
            this.fileWatcher = fs.watch(filePath, (eventType) => {
                if (eventType === 'change') {
                    console.log('\n🔄 Context file changed, reloading...');
                    this.reloadCurrentRegion();
                }
            });
        }
        catch (error) {
            console.log(`⚠️  Warning: Could not set up file watching: ${error}`);
        }
    }
    /**
     * Reload the current region context with enhanced error handling
     */
    reloadCurrentRegion() {
        const status = this.assistant.getStatus();
        if (!status.currentRegion) {
            console.log('❌ No region currently loaded.');
            console.log('💡 Use the "switch" command to select a region first.');
            return;
        }
        try {
            console.log('🔄 Reloading region context...');
            // Find the current region file
            const availableRegions = this.assistant.getAvailableRegions();
            if (!availableRegions.includes(status.currentRegion)) {
                console.log('❌ Could not find current region file.');
                console.log('💡 The context file may have been moved or deleted.');
                console.log('   Use "switch" to select a different region.');
                return;
            }
            // Reload by finding and loading the region file again
            this.loadRegion(status.currentRegion);
        }
        catch (error) {
            console.log(`❌ Error reloading region: ${error.message}`);
            console.log('💡 Suggestions:');
            console.log('   • Check if the context file is valid');
            console.log('   • Try switching to a different region');
            console.log('   • Verify file permissions and accessibility');
        }
    }
    /**
     * Start the interactive query processing loop
     */
    startQueryLoop() {
        console.log('\n💬 Ready for your questions! (type "help" for assistance, "quit" to exit)\n');
        this.rl.prompt();
        this.rl.on('line', async (input) => {
            const trimmedInput = input.trim();
            if (!trimmedInput) {
                this.rl.prompt();
                return;
            }
            // Handle commands
            if (await this.handleCommand(trimmedInput)) {
                this.rl.prompt();
                return;
            }
            // Process as a cultural query
            await this.processQuery(trimmedInput);
            this.rl.prompt();
        });
        this.rl.on('close', () => {
            this.cleanup();
            console.log('\n👋 Thanks for using Local Culture Assistant!');
            process.exit(0);
        });
    }
    /**
     * Handle special commands
     */
    async handleCommand(input) {
        const command = input.toLowerCase();
        switch (command) {
            case 'help':
                this.displayHelp();
                return true;
            case 'regions':
                this.listRegions();
                return true;
            case 'switch':
                await this.selectRegion();
                return true;
            case 'reload':
                this.reloadCurrentRegion();
                return true;
            case 'status':
                this.displayStatus();
                return true;
            case 'config':
                this.displayConfig();
                return true;
            case 'cache':
                this.displayCacheStats();
                return true;
            case 'quit':
            case 'exit':
                this.rl.close();
                return true;
            default:
                return false;
        }
    }
    /**
     * List available regions
     */
    listRegions() {
        const availableRegions = this.assistant.getAvailableRegions();
        const status = this.assistant.getStatus();
        console.log('\n📍 Available regions:');
        if (availableRegions.length === 0) {
            console.log('  No regions found in ./contexts directory');
        }
        else {
            availableRegions.forEach((region, index) => {
                const current = status.currentRegion === region ? ' (current)' : '';
                console.log(`  ${index + 1}. ${region}${current}`);
            });
        }
        console.log('');
    }
    /**
     * Process a cultural query with comprehensive error handling
     */
    async processQuery(query) {
        const status = this.assistant.getStatus();
        if (!status.isReady) {
            console.log('❌ No region loaded. Please select a region first.');
            console.log('💡 Use the "switch" command to select a region.');
            return;
        }
        if (!query || query.trim() === '') {
            console.log('💡 Please enter a question or query.');
            console.log('   Examples: "What does hella mean?", "Where should I eat?", "Local customs?"');
            return;
        }
        try {
            console.log('🤔 Processing your query...\n');
            const result = await this.assistant.processQuery(query);
            this.displayResponse(result);
        }
        catch (error) {
            console.log(`❌ Error processing query: ${error.message}`);
            console.log('💡 Suggestions:');
            console.log('   • Try rephrasing your question');
            console.log('   • Check if the current region has relevant information');
            console.log('   • Use the "help" command for examples');
            console.log('   • Try reloading the region with "reload"');
        }
    }
    /**
     * Extract potential slang terms from query
     */
    extractSlangTerms(query, keywords) {
        // Look for quoted terms or terms after "what does" patterns
        const quotedTerms = query.match(/"([^"]+)"|'([^']+)'/g);
        if (quotedTerms) {
            return quotedTerms.map(term => term.replace(/['"]/g, ''));
        }
        // Look for terms after "what does" or "meaning of"
        const whatDoesMatch = query.match(/what does (.+?) mean/i);
        if (whatDoesMatch) {
            return [whatDoesMatch[1].trim()];
        }
        const meaningOfMatch = query.match(/meaning of (.+?)(?:\?|$)/i);
        if (meaningOfMatch) {
            return [meaningOfMatch[1].trim()];
        }
        // Fall back to keywords, filtering out common words
        const commonWords = new Set(['what', 'does', 'mean', 'is', 'the', 'meaning', 'of']);
        return keywords.filter(keyword => keyword.length > 2 &&
            !commonWords.has(keyword.toLowerCase()) &&
            !keyword.includes(' ') // Prefer single words for slang
        ).slice(0, 3); // Limit to first 3 potential terms
    }
    /**
     * Extract location terms from query
     */
    extractLocationTerms(query, keywords) {
        // Look for terms after location indicators
        const whereIsMatch = query.match(/where is (.+?)(?:\?|$)/i);
        if (whereIsMatch) {
            return [whereIsMatch[1].trim()];
        }
        const aboutMatch = query.match(/about (.+?)(?:\?|$)/i);
        if (aboutMatch) {
            return [aboutMatch[1].trim()];
        }
        // Look for proper nouns (capitalized words) in keywords
        const properNouns = keywords.filter(keyword => /^[A-Z]/.test(keyword) && keyword.length > 2);
        if (properNouns.length > 0) {
            return properNouns.slice(0, 2);
        }
        // Fall back to longer keywords that might be place names
        return keywords.filter(keyword => keyword.length > 3 &&
            !keyword.includes('where') &&
            !keyword.includes('location')).slice(0, 2);
    }
    /**
     * Display the formatted response
     */
    displayResponse(result) {
        if (typeof result === 'object' && result.response) {
            // New integrated response format
            console.log('💡 ' + result.response);
            if (result.culturalContext) {
                console.log(`\n🌍 ${result.culturalContext}`);
            }
            if (result.confidence !== undefined) {
                const confidenceEmoji = result.confidence > 0.7 ? '🎯' : result.confidence > 0.4 ? '🤔' : '❓';
                console.log(`\n${confidenceEmoji} Confidence: ${Math.round(result.confidence * 100)}%`);
            }
            if (result.processingTime !== undefined) {
                console.log(`⚡ Processed in ${result.processingTime}ms`);
            }
        }
        else {
            // Legacy response format
            console.log('💡 ' + (result.content || result));
            if (result.culturalContext) {
                console.log(`\n🌍 ${result.culturalContext}`);
            }
        }
        console.log(''); // Add spacing
    }
    /**
     * Display application status
     */
    displayStatus() {
        const status = this.assistant.getStatus();
        const config = this.assistant.getConfig();
        console.log('\n📊 Application Status');
        console.log('====================');
        console.log(`🌍 Current Region: ${status.currentRegion || 'None loaded'}`);
        console.log(`📍 Available Regions: ${status.availableRegions.length}`);
        console.log(`💬 Total Queries: ${status.totalQueries}`);
        console.log(`⏱️  Uptime: ${Math.round(status.uptime / 1000)}s`);
        console.log(`📁 Context Directory: ${config.contextDirectory}`);
        console.log(`🔄 Auto Reload: ${config.autoReload ? 'Enabled' : 'Disabled'}`);
        console.log(`📝 Log Level: ${config.logLevel}`);
        console.log(`💾 Cache: ${config.cacheEnabled ? 'Enabled' : 'Disabled'}`);
        console.log('');
    }
    /**
     * Display current configuration
     */
    displayConfig() {
        const config = this.assistant.getConfig();
        console.log('\n⚙️  Current Configuration');
        console.log('========================');
        console.log(`📁 Context Directory: ${config.contextDirectory}`);
        console.log(`🔄 Auto Reload: ${config.autoReload}`);
        console.log(`📏 Max Query Length: ${config.maxQueryLength}`);
        console.log(`⏱️  Query Timeout: ${config.queryTimeout}ms`);
        console.log(`📊 Max Recommendations: ${config.maxRecommendations}`);
        console.log(`📖 Include Examples: ${config.includeExamples}`);
        console.log(`📝 Verbose Responses: ${config.verboseResponses}`);
        console.log(`🔍 Log Level: ${config.logLevel}`);
        console.log(`📄 Log to File: ${config.logToFile}`);
        console.log(`💾 Cache Enabled: ${config.cacheEnabled}`);
        console.log(`🗂️  Max Cache Size: ${config.maxCacheSize}`);
        console.log('');
    }
    /**
     * Display cache statistics
     */
    displayCacheStats() {
        const stats = this.assistant.getCacheStats();
        console.log('\n💾 Cache Statistics');
        console.log('==================');
        console.log(`📊 Current Size: ${stats.size}/${stats.maxSize}`);
        console.log(`🎯 Hit Rate: ${Math.round(stats.hitRate * 100)}%`);
        console.log(`💡 Usage: ${Math.round((stats.size / stats.maxSize) * 100)}% full`);
        console.log('');
    }
    /**
     * Prompt user for input
     */
    promptUser(question) {
        return new Promise((resolve) => {
            this.rl.question(question, (answer) => {
                resolve(answer.trim());
            });
        });
    }
    /**
     * Clean up resources
     */
    cleanup() {
        if (this.fileWatcher) {
            this.fileWatcher.close();
        }
        this.rl.close();
        this.logger.info('CLI Interface cleaned up');
    }
}
exports.CLIInterface = CLIInterface;
//# sourceMappingURL=CLIInterface.js.map