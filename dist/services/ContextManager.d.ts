import { RegionProfile } from '../models/RegionProfile';
export interface ValidationResult {
    isValid: boolean;
    errors: string[];
    warnings?: string[];
}
export interface ContextLoadResult {
    success: boolean;
    profile?: RegionProfile;
    error?: string;
    suggestions?: string[];
}
export declare class ContextManager {
    /**
     * Load and parse a context file into a RegionProfile with comprehensive error handling
     */
    loadContext(filePath: string): RegionProfile;
    /**
     * Get similar file names for suggestions when file not found
     */
    private getSimilarFiles;
    /**
     * Parse context content from markdown with frontmatter with enhanced error handling
     */
    parseContextContent(content: string, filePath?: string): RegionProfile;
    /**
     * Sanitize string input to prevent issues
     */
    private sanitizeString;
    /**
     * Extract title from markdown content as fallback
     */
    private extractTitleFromContent;
    /**
     * Serialize a RegionProfile back to context file format
     */
    serializeContext(profile: RegionProfile): string;
    /**
     * Validate a context object against expected schema with detailed error reporting
     */
    validateContext(context: any): ValidationResult;
    /**
     * List available context files in a directory with error handling
     */
    listAvailableRegions(contextDir?: string): string[];
    /**
     * Get metadata for all available regions with comprehensive error handling
     */
    getAvailableRegionsWithMetadata(contextDir?: string): Array<{
        name: string;
        description: string;
        filePath: string;
    }>;
    private extractSections;
    private parseSlangSection;
    private parseFoodSection;
    private parseGeographySection;
    private parseCustomsSection;
    private parseTransportationSection;
}
//# sourceMappingURL=ContextManager.d.ts.map