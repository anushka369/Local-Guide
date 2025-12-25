import { RegionProfile } from '../models/RegionProfile';
import { QueryAnalysis, QueryCategory } from './QueryProcessor';
import { Translation, Recommendation, LocationInfo } from './KnowledgeMatcher';
import { CustomsGuidance } from './CustomsHandler';
import { TransportationGuidance } from './TransportationHandler';
export interface FormattedResponse {
    content: string;
    category: QueryCategory;
    hasRelevantContext: boolean;
    culturalContext?: string;
    recommendations?: Recommendation[];
    translations?: Translation[];
    locationInfo?: LocationInfo[];
    customsGuidance?: CustomsGuidance[];
    transportationGuidance?: TransportationGuidance[];
}
export declare class ResponseGenerator {
    private regionProfile;
    /**
     * Set the active region profile for response generation
     */
    setRegionProfile(profile: RegionProfile | null): void;
    /**
     * Format a culturally-appropriate response based on query analysis and matched data
     */
    formatResponse(queryAnalysis: QueryAnalysis, translations?: Translation[], recommendations?: Recommendation[], locationInfo?: LocationInfo[], customsGuidance?: CustomsGuidance[], transportationGuidance?: TransportationGuidance[]): FormattedResponse;
    /**
     * Check if there is relevant context for the query
     */
    private hasRelevantContext;
    /**
     * Format response when no relevant context is available
     */
    private formatContextAbsenceResponse;
    /**
     * Generate the main response content
     */
    private generateResponseContent;
    /**
     * Format translation results
     */
    private formatTranslations;
    /**
     * Format recommendations by category
     */
    private formatRecommendations;
    /**
     * Format customs guidance
     */
    private formatCustomsGuidance;
    /**
     * Format transportation guidance
     */
    private formatTransportationGuidance;
    private formatLocationInfo;
    /**
     * Add cultural context to responses
     */
    private addCulturalContext;
    /**
     * Categorize recommendations for better organization
     */
    private categorizeRecommendations;
    /**
     * Capitalize category names for display
     */
    private capitalizeCategory;
}
//# sourceMappingURL=ResponseGenerator.d.ts.map