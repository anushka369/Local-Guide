import { RegionProfile } from '../models/RegionProfile';
import { QueryCategory } from './QueryProcessor';
export interface Translation {
    term: string;
    definition: string;
    usage: string;
    examples: string[];
    formality: 'casual' | 'informal' | 'offensive';
    confidence: number;
}
export interface Recommendation {
    name: string;
    type: string;
    description: string;
    category: string;
    relevanceScore: number;
    culturalContext?: string;
}
export interface LocationInfo {
    name: string;
    type: 'neighborhood' | 'landmark' | 'general';
    description: string;
    location?: string;
    culturalSignificance?: string;
    characteristics?: string[];
    relevanceScore: number;
}
export declare class KnowledgeMatcher {
    private regionProfile;
    /**
     * Set the active region profile for matching
     */
    setRegionProfile(profile: RegionProfile): void;
    /**
     * Find slang translation with fuzzy matching
     */
    findSlangTranslation(term: string): Translation | null;
    /**
     * Get recommendations for food, places, and activities
     */
    getRecommendations(category: QueryCategory, keywords?: string[], preferences?: any): Recommendation[];
    /**
     * Search for geographic information
     */
    searchGeography(location: string): LocationInfo[];
    /**
     * Get food-related recommendations
     */
    private getFoodRecommendations;
    /**
     * Get location-based recommendations
     */
    private getLocationRecommendations;
    /**
     * Get customs-related recommendations
     */
    private getCustomsRecommendations;
    /**
     * Get transportation-related recommendations
     */
    private getTransportationRecommendations;
    /**
     * Calculate fuzzy matching score between two strings
     */
    private calculateFuzzyScore;
    /**
     * Calculate Levenshtein distance between two strings
     */
    private levenshteinDistance;
    /**
     * Calculate relevance score based on keyword matches
     */
    private calculateRelevanceScore;
    /**
     * Calculate location relevance score
     */
    private calculateLocationRelevance;
}
//# sourceMappingURL=KnowledgeMatcher.d.ts.map