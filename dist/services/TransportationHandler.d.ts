import { RegionProfile } from '../models/RegionProfile';
import { QueryAnalysis } from './QueryProcessor';
export interface TransportationGuidance {
    type: 'public_transit' | 'rideshare' | 'walking' | 'cycling' | 'general';
    title: string;
    description: string;
    culturalNorms: string[];
    practicalTips: string[];
    etiquette: string[];
    relevanceScore: number;
    category: string;
}
export interface TransportationRecommendation {
    mode: string;
    description: string;
    culturalContext: string;
    tips: string[];
    norms: string[];
    suitability: 'high' | 'medium' | 'low';
    costLevel: 'free' | 'low' | 'medium' | 'high' | 'unknown';
}
/**
 * Specialized handler for transportation queries with cultural norms integration
 * Provides culturally-aware transportation advice and local transit guidance
 */
export declare class TransportationHandler {
    private regionProfile;
    /**
     * Set the active region profile for transportation processing
     */
    setRegionProfile(profile: RegionProfile): void;
    /**
     * Process transportation-related queries with cultural context
     */
    processTransportationQuery(queryAnalysis: QueryAnalysis): TransportationGuidance[];
    /**
     * Get transportation recommendations based on query intent
     */
    getTransportationRecommendations(intent: string, keywords?: string[]): TransportationRecommendation[];
    /**
     * Get cultural norms for specific transportation modes
     */
    getTransportationCulturalNorms(mode: string): string[];
    /**
     * Process public transit guidance
     */
    private processPublicTransitGuidance;
    /**
     * Process rideshare guidance
     */
    private processRideshareGuidance;
    /**
     * Process walking guidance
     */
    private processWalkingGuidance;
    /**
     * Process cycling guidance
     */
    private processCyclingGuidance;
    /**
     * Calculate transportation relevance score
     */
    private calculateTransportRelevance;
    /**
     * Check if query is relevant for public transit
     */
    private isRelevantForPublicTransit;
    /**
     * Check if query is relevant for rideshare
     */
    private isRelevantForRideshare;
    /**
     * Check if query is relevant for walking
     */
    private isRelevantForWalking;
    /**
     * Check if query is relevant for cycling
     */
    private isRelevantForCycling;
    /**
     * Assess public transit suitability
     */
    private assessPublicTransitSuitability;
    /**
     * Assess rideshare suitability
     */
    private assessRideshareSuitability;
    /**
     * Assess walking suitability based on walkability description
     */
    private assessWalkingSuitability;
    /**
     * Assess cycling suitability based on infrastructure description
     */
    private assessCyclingSuitability;
    /**
     * Format cultural norms for display
     */
    private formatCulturalNorms;
}
//# sourceMappingURL=TransportationHandler.d.ts.map