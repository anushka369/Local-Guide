import { RegionProfile } from '../models/RegionProfile';
import { QueryAnalysis } from './QueryProcessor';
export interface CustomsGuidance {
    type: 'etiquette' | 'social_norm' | 'tradition' | 'behavior';
    title: string;
    description: string;
    context: string;
    importance: 'low' | 'medium' | 'high';
    examples?: string[];
    taboos?: string[];
    relevanceScore: number;
}
export interface BehaviorAdvice {
    situation: string;
    guidelines: string[];
    culturalContext: string;
    dosList: string[];
    dontsList: string[];
    importance: 'low' | 'medium' | 'high';
}
/**
 * Specialized handler for customs and etiquette queries
 * Provides culturally-aware guidance on social behavior and local customs
 */
export declare class CustomsHandler {
    private regionProfile;
    /**
     * Set the active region profile for customs processing
     */
    setRegionProfile(profile: RegionProfile): void;
    /**
     * Process customs-related queries and provide cultural guidance
     */
    processCustomsQuery(queryAnalysis: QueryAnalysis): CustomsGuidance[];
    /**
     * Get specific behavior advice for social situations
     */
    getBehaviorAdvice(situation: string, keywords?: string[]): BehaviorAdvice[];
    /**
     * Get etiquette guidance for specific contexts
     */
    getEtiquetteGuidance(context: string): CustomsGuidance[];
    /**
     * Process social norms from the region profile
     */
    private processSocialNorms;
    /**
     * Process etiquette guidelines from the region profile
     */
    private processEtiquette;
    /**
     * Process traditions and holidays from the region profile
     */
    private processTraditions;
    /**
     * Calculate relevance score based on keyword matches
     */
    private calculateRelevanceScore;
    /**
     * Calculate situation relevance for behavior advice
     */
    private calculateSituationRelevance;
    /**
     * Calculate context relevance for etiquette guidance
     */
    private calculateContextRelevance;
    /**
     * Calculate fuzzy matching score between two strings
     */
    private calculateFuzzyScore;
    /**
     * Determine behavior importance based on situation context
     */
    private determineBehaviorImportance;
}
//# sourceMappingURL=CustomsHandler.d.ts.map