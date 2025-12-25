"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialBehaviorGuide = void 0;
const CustomsHandler_1 = require("./CustomsHandler");
/**
 * Social behavior guidance system that provides culturally-appropriate advice
 * for various social situations and interactions
 */
class SocialBehaviorGuide {
    constructor() {
        this.regionProfile = null;
        this.customsHandler = new CustomsHandler_1.CustomsHandler();
    }
    /**
     * Set the active region profile for social behavior guidance
     */
    setRegionProfile(profile) {
        this.regionProfile = profile;
        this.customsHandler.setRegionProfile(profile);
    }
    /**
     * Get social behavior guidance for a specific situation
     */
    getSocialGuidance(situation, queryAnalysis) {
        if (!this.regionProfile) {
            return [];
        }
        const guidance = [];
        const normalizedSituation = situation.toLowerCase();
        // Get behavior advice from customs handler
        const behaviorAdvice = this.customsHandler.getBehaviorAdvice(situation, queryAnalysis?.keywords || []);
        // Convert behavior advice to social guidance
        for (const advice of behaviorAdvice) {
            guidance.push({
                situation: advice.situation,
                guidance: advice.guidelines.join('. '),
                culturalContext: advice.culturalContext,
                importance: advice.importance,
                category: this.categorizeSituation(advice.situation),
                dosList: advice.dosList,
                dontsList: advice.dontsList
            });
        }
        // Add general social patterns
        guidance.push(...this.getGeneralSocialPatterns(normalizedSituation));
        return guidance.sort((a, b) => {
            const importanceOrder = { high: 3, medium: 2, low: 1 };
            return importanceOrder[b.importance] - importanceOrder[a.importance];
        });
    }
    /**
     * Get behavior patterns for common social contexts
     */
    getBehaviorPatterns(context) {
        if (!this.regionProfile || !this.regionProfile.customs) {
            return [];
        }
        const patterns = [];
        const normalizedContext = context.toLowerCase();
        // Extract patterns from social norms
        for (const norm of this.regionProfile.customs.socialNorms) {
            if (this.isContextRelevant(normalizedContext, norm.context)) {
                patterns.push({
                    context: norm.context,
                    expectedBehavior: norm.description,
                    culturalSignificance: `This is considered ${norm.importance} importance in ${this.regionProfile.name}`,
                    commonMistakes: this.inferCommonMistakes(norm.description),
                    tips: norm.examples || [norm.description]
                });
            }
        }
        // Extract patterns from etiquette
        for (const etiquette of this.regionProfile.customs.etiquette) {
            if (this.isContextRelevant(normalizedContext, etiquette.situation)) {
                patterns.push({
                    context: etiquette.situation,
                    expectedBehavior: etiquette.guidelines.join('. '),
                    culturalSignificance: `Important etiquette in ${this.regionProfile.name}`,
                    commonMistakes: etiquette.taboos || [],
                    tips: etiquette.guidelines
                });
            }
        }
        return patterns;
    }
    /**
     * Provide guidance for specific social interactions
     */
    getInteractionGuidance(interactionType) {
        const commonInteractions = {
            'greeting': () => this.getGreetingGuidance(),
            'dining': () => this.getDiningGuidance(),
            'business': () => this.getBusinessGuidance(),
            'public': () => this.getPublicBehaviorGuidance(),
            'social': () => this.getSocialEventGuidance()
        };
        const normalizedType = interactionType.toLowerCase();
        // Find matching interaction type
        for (const [type, guidanceFunc] of Object.entries(commonInteractions)) {
            if (normalizedType.includes(type)) {
                return guidanceFunc();
            }
        }
        // Return general guidance if no specific match
        return this.getGeneralSocialGuidance();
    }
    /**
     * Get cultural appropriateness assessment for a behavior
     */
    assessBehaviorAppropriateness(behavior, context) {
        if (!this.regionProfile) {
            return {
                appropriate: true,
                explanation: 'No cultural context available for assessment',
                culturalNote: 'General behavior assessment'
            };
        }
        const normalizedBehavior = behavior.toLowerCase();
        const normalizedContext = context.toLowerCase();
        // Check against known taboos
        for (const etiquette of this.regionProfile.customs.etiquette) {
            if (this.isContextRelevant(normalizedContext, etiquette.situation)) {
                if (etiquette.taboos) {
                    for (const taboo of etiquette.taboos) {
                        if (normalizedBehavior.includes(taboo.toLowerCase())) {
                            return {
                                appropriate: false,
                                explanation: `This behavior is considered inappropriate in ${etiquette.situation}`,
                                alternatives: etiquette.guidelines,
                                culturalNote: `In ${this.regionProfile.name}, this is considered a social taboo`
                            };
                        }
                    }
                }
            }
        }
        // Check against social norms
        for (const norm of this.regionProfile.customs.socialNorms) {
            if (this.isContextRelevant(normalizedContext, norm.context)) {
                if (normalizedBehavior.includes(norm.description.toLowerCase())) {
                    return {
                        appropriate: true,
                        explanation: `This behavior aligns with local social norms`,
                        culturalNote: `This is considered ${norm.importance} importance in ${this.regionProfile.name}`
                    };
                }
            }
        }
        return {
            appropriate: true,
            explanation: 'No specific cultural concerns identified',
            culturalNote: `General behavior in ${this.regionProfile.name}`
        };
    }
    /**
     * Get greeting guidance
     */
    getGreetingGuidance() {
        return this.getSituationSpecificGuidance('greeting', [
            'greeting', 'hello', 'introduction', 'meeting people', 'handshake'
        ]);
    }
    /**
     * Get dining guidance
     */
    getDiningGuidance() {
        return this.getSituationSpecificGuidance('dining', [
            'dining', 'eating', 'restaurant', 'meal', 'table manners', 'food'
        ]);
    }
    /**
     * Get business guidance
     */
    getBusinessGuidance() {
        return this.getSituationSpecificGuidance('business', [
            'business', 'work', 'meeting', 'professional', 'office', 'formal'
        ]);
    }
    /**
     * Get public behavior guidance
     */
    getPublicBehaviorGuidance() {
        return this.getSituationSpecificGuidance('public', [
            'public', 'street', 'transportation', 'queue', 'line', 'crowd'
        ]);
    }
    /**
     * Get social event guidance
     */
    getSocialEventGuidance() {
        return this.getSituationSpecificGuidance('social', [
            'party', 'social', 'event', 'gathering', 'celebration', 'informal'
        ]);
    }
    /**
     * Get general social guidance
     */
    getGeneralSocialGuidance() {
        if (!this.regionProfile || !this.regionProfile.customs) {
            return [];
        }
        const guidance = [];
        // Add general social norms
        for (const norm of this.regionProfile.customs.socialNorms.slice(0, 3)) {
            guidance.push({
                situation: norm.context,
                guidance: norm.description,
                culturalContext: `General social norm in ${this.regionProfile.name}`,
                importance: norm.importance,
                category: 'general',
                dosList: [norm.description],
                dontsList: [],
                examples: norm.examples
            });
        }
        return guidance;
    }
    /**
     * Get situation-specific guidance
     */
    getSituationSpecificGuidance(category, keywords) {
        if (!this.regionProfile || !this.regionProfile.customs) {
            return [];
        }
        const guidance = [];
        // Search social norms
        for (const norm of this.regionProfile.customs.socialNorms) {
            if (this.matchesKeywords(norm.context, keywords) ||
                this.matchesKeywords(norm.description, keywords)) {
                guidance.push({
                    situation: norm.context,
                    guidance: norm.description,
                    culturalContext: `Social norm for ${category} in ${this.regionProfile.name}`,
                    importance: norm.importance,
                    category,
                    dosList: [norm.description],
                    dontsList: [],
                    examples: norm.examples
                });
            }
        }
        // Search etiquette
        for (const etiquette of this.regionProfile.customs.etiquette) {
            if (this.matchesKeywords(etiquette.situation, keywords)) {
                guidance.push({
                    situation: etiquette.situation,
                    guidance: etiquette.guidelines.join('. '),
                    culturalContext: `Etiquette for ${category} in ${this.regionProfile.name}`,
                    importance: 'medium',
                    category,
                    dosList: etiquette.guidelines,
                    dontsList: etiquette.taboos || []
                });
            }
        }
        return guidance;
    }
    /**
     * Get general social patterns for a situation
     */
    getGeneralSocialPatterns(situation) {
        if (!this.regionProfile || !this.regionProfile.customs) {
            return [];
        }
        const patterns = [];
        // Look for relevant social norms
        for (const norm of this.regionProfile.customs.socialNorms) {
            if (situation.includes(norm.context.toLowerCase()) ||
                norm.context.toLowerCase().includes(situation)) {
                patterns.push({
                    situation: norm.context,
                    guidance: norm.description,
                    culturalContext: `Social pattern in ${this.regionProfile.name}`,
                    importance: norm.importance,
                    category: this.categorizeSituation(norm.context),
                    dosList: [norm.description],
                    dontsList: [],
                    examples: norm.examples
                });
            }
        }
        return patterns;
    }
    /**
     * Categorize a situation into social guidance categories
     */
    categorizeSituation(situation) {
        const lowerSituation = situation.toLowerCase();
        if (lowerSituation.includes('greeting') || lowerSituation.includes('hello') ||
            lowerSituation.includes('introduction')) {
            return 'greeting';
        }
        if (lowerSituation.includes('dining') || lowerSituation.includes('eating') ||
            lowerSituation.includes('restaurant') || lowerSituation.includes('meal')) {
            return 'dining';
        }
        if (lowerSituation.includes('business') || lowerSituation.includes('work') ||
            lowerSituation.includes('professional') || lowerSituation.includes('meeting')) {
            return 'business';
        }
        if (lowerSituation.includes('public') || lowerSituation.includes('street') ||
            lowerSituation.includes('transportation')) {
            return 'public';
        }
        if (lowerSituation.includes('party') || lowerSituation.includes('social') ||
            lowerSituation.includes('event')) {
            return 'social';
        }
        return 'general';
    }
    /**
     * Check if context is relevant to a situation
     */
    isContextRelevant(context, situation) {
        const contextWords = context.split(/\s+/);
        const situationLower = situation.toLowerCase();
        return contextWords.some(word => word.length > 2 && situationLower.includes(word));
    }
    /**
     * Check if text matches any of the provided keywords
     */
    matchesKeywords(text, keywords) {
        const lowerText = text.toLowerCase();
        return keywords.some(keyword => lowerText.includes(keyword));
    }
    /**
     * Infer common mistakes from a behavioral description
     */
    inferCommonMistakes(description) {
        const mistakes = [];
        const lowerDesc = description.toLowerCase();
        // Infer opposite behaviors as common mistakes
        if (lowerDesc.includes('quiet') || lowerDesc.includes('silent')) {
            mistakes.push('Being too loud or disruptive');
        }
        if (lowerDesc.includes('polite') || lowerDesc.includes('respectful')) {
            mistakes.push('Being rude or dismissive');
        }
        if (lowerDesc.includes('punctual') || lowerDesc.includes('on time')) {
            mistakes.push('Arriving late without notice');
        }
        if (lowerDesc.includes('formal') || lowerDesc.includes('professional')) {
            mistakes.push('Being too casual or informal');
        }
        return mistakes;
    }
}
exports.SocialBehaviorGuide = SocialBehaviorGuide;
//# sourceMappingURL=SocialBehaviorGuide.js.map