export declare enum QueryCategory {
    SLANG = "slang",
    FOOD = "food",
    GEOGRAPHY = "geography",
    CUSTOMS = "customs",
    TRANSPORTATION = "transportation",
    GENERAL = "general"
}
export interface QueryAnalysis {
    originalQuery: string;
    category: QueryCategory;
    keywords: string[];
    intent: string;
    confidence: number;
}
export declare class QueryProcessor {
    private slangKeywords;
    private foodKeywords;
    private geographyKeywords;
    private customsKeywords;
    private transportationKeywords;
    /**
     * Process a user query and return analysis results
     */
    processQuery(input: string): QueryAnalysis;
    /**
     * Categorize a query into one of the supported types
     */
    categorizeQuery(query: string, keywords?: string[]): QueryCategory;
    /**
     * Extract relevant keywords from a query
     */
    extractKeywords(query: string): string[];
    /**
     * Determine the specific intent within a category
     */
    private determineIntent;
    /**
     * Calculate confidence score for the categorization
     */
    private calculateConfidence;
    /**
     * Get relevant keywords for a specific category
     */
    private getRelevantKeywords;
}
//# sourceMappingURL=QueryProcessor.d.ts.map