import { RegionProfile } from '../models/RegionProfile';
import { QueryAnalysis } from './QueryProcessor';
export interface SocialGuidance {
    situation: string;
    guidance: string;
    culturalContext: string;
    importance: 'low' | 'medium' | 'high';
    category: 'greeting' | 'dining' | 'business' | 'social' | 'public' | 'general';
    dosList: string[];
    dontsList: string[];
    examples?: string[];
}
export interface BehaviorPattern {
    context: string;
    expectedBehavior: string;
    culturalSignificance: string;
    commonMistakes: string[];
    tips: string[];
}
/**
 * Social behavior guidance system that provides culturally-appropriate advice
 * for various social situations and interactions
 */
export declare class SocialBehaviorGuide {
    private regionProfile;
    private customsHandler;
    constructor();
    /**
     * Set the active region profile for social behavior guidance
     */
    setRegionProfile(profile: RegionProfile): void;
    /**
     * Get social behavior guidance for a specific situation
     */
    getSocialGuidance(situation: string, queryAnalysis?: QueryAnalysis): SocialGuidance[];
    /**
     * Get behavior patterns for common social contexts
     */
    getBehaviorPatterns(context: string): BehaviorPattern[];
    /**
     * Provide guidance for specific social interactions
     */
    getInteractionGuidance(interactionType: string): SocialGuidance[];
    /**
     * Get cultural appropriateness assessment for a behavior
     */
    assessBehaviorAppropriateness(behavior: string, context: string): {
        appropriate: boolean;
        explanation: string;
        alternatives?: string[];
        culturalNote: string;
    };
    /**
     * Get greeting guidance
     */
    private getGreetingGuidance;
    /**
     * Get dining guidance
     */
    private getDiningGuidance;
    /**
     * Get business guidance
     */
    private getBusinessGuidance;
    /**
     * Get public behavior guidance
     */
    private getPublicBehaviorGuidance;
    /**
     * Get social event guidance
     */
    private getSocialEventGuidance;
    /**
     * Get general social guidance
     */
    private getGeneralSocialGuidance;
    /**
     * Get situation-specific guidance
     */
    private getSituationSpecificGuidance;
    /**
     * Get general social patterns for a situation
     */
    private getGeneralSocialPatterns;
    /**
     * Categorize a situation into social guidance categories
     */
    private categorizeSituation;
    /**
     * Check if context is relevant to a situation
     */
    private isContextRelevant;
    /**
     * Check if text matches any of the provided keywords
     */
    private matchesKeywords;
    /**
     * Infer common mistakes from a behavioral description
     */
    private inferCommonMistakes;
}
//# sourceMappingURL=SocialBehaviorGuide.d.ts.map