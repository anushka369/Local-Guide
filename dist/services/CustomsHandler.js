"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomsHandler = void 0;
/**
 * Specialized handler for customs and etiquette queries
 * Provides culturally-aware guidance on social behavior and local customs
 */
class CustomsHandler {
    constructor() {
        this.regionProfile = null;
    }
    /**
     * Set the active region profile for customs processing
     */
    setRegionProfile(profile) {
        this.regionProfile = profile;
    }
    /**
     * Process customs-related queries and provide cultural guidance
     */
    processCustomsQuery(queryAnalysis) {
        if (!this.regionProfile || !this.regionProfile.customs) {
            return [];
        }
        const guidance = [];
        const keywords = queryAnalysis.keywords.map(k => k.toLowerCase());
        const query = queryAnalysis.originalQuery.toLowerCase();
        // Process social norms
        guidance.push(...this.processSocialNorms(keywords, query));
        // Process etiquette guidelines
        guidance.push(...this.processEtiquette(keywords, query));
        // Process traditions and holidays
        guidance.push(...this.processTraditions(keywords, query));
        // Sort by relevance score
        return guidance.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }
    /**
     * Get specific behavior advice for social situations
     */
    getBehaviorAdvice(situation, keywords = []) {
        if (!this.regionProfile || !this.regionProfile.customs) {
            return [];
        }
        const advice = [];
        const normalizedSituation = situation.toLowerCase();
        // Find relevant etiquette for the situation
        for (const etiquette of this.regionProfile.customs.etiquette) {
            const relevanceScore = this.calculateSituationRelevance(normalizedSituation, etiquette.situation, keywords);
            if (relevanceScore > 0.3) {
                advice.push({
                    situation: etiquette.situation,
                    guidelines: etiquette.guidelines,
                    culturalContext: `In ${this.regionProfile.name}, this is considered important social behavior.`,
                    dosList: etiquette.guidelines,
                    dontsList: etiquette.taboos || [],
                    importance: this.determineBehaviorImportance(etiquette.situation)
                });
            }
        }
        // Find relevant social norms
        for (const norm of this.regionProfile.customs.socialNorms) {
            const relevanceScore = this.calculateSituationRelevance(normalizedSituation, norm.context, keywords);
            if (relevanceScore > 0.3) {
                advice.push({
                    situation: norm.context,
                    guidelines: [norm.description],
                    culturalContext: `This is a ${norm.importance} priority social norm in ${this.regionProfile.name}.`,
                    dosList: [norm.description],
                    dontsList: [],
                    importance: norm.importance
                });
            }
        }
        return advice.sort((a, b) => {
            const importanceOrder = { high: 3, medium: 2, low: 1 };
            return importanceOrder[b.importance] - importanceOrder[a.importance];
        });
    }
    /**
     * Get etiquette guidance for specific contexts
     */
    getEtiquetteGuidance(context) {
        if (!this.regionProfile || !this.regionProfile.customs) {
            return [];
        }
        const guidance = [];
        const normalizedContext = context.toLowerCase();
        for (const etiquette of this.regionProfile.customs.etiquette) {
            const relevanceScore = this.calculateContextRelevance(normalizedContext, etiquette.situation);
            if (relevanceScore > 0.2) {
                guidance.push({
                    type: 'etiquette',
                    title: `Etiquette for ${etiquette.situation}`,
                    description: etiquette.guidelines.join('. '),
                    context: etiquette.situation,
                    importance: this.determineBehaviorImportance(etiquette.situation),
                    taboos: etiquette.taboos,
                    relevanceScore
                });
            }
        }
        return guidance.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }
    /**
     * Process social norms from the region profile
     */
    processSocialNorms(keywords, query) {
        const guidance = [];
        for (const norm of this.regionProfile.customs.socialNorms) {
            let relevanceScore = this.calculateRelevanceScore(keywords, [
                norm.context,
                norm.description,
                ...(norm.examples || [])
            ]);
            // Also check for direct query matches
            if (query.includes(norm.context.toLowerCase()) ||
                norm.description.toLowerCase().includes(query.substring(0, 20))) {
                relevanceScore += 0.3;
            }
            if (relevanceScore > 0.2) {
                guidance.push({
                    type: 'social_norm',
                    title: `Social Norm: ${norm.context}`,
                    description: norm.description,
                    context: norm.context,
                    importance: norm.importance,
                    examples: norm.examples,
                    relevanceScore: Math.min(relevanceScore, 1.0)
                });
            }
        }
        return guidance;
    }
    /**
     * Process etiquette guidelines from the region profile
     */
    processEtiquette(keywords, query) {
        const guidance = [];
        for (const etiquette of this.regionProfile.customs.etiquette) {
            let relevanceScore = this.calculateRelevanceScore(keywords, [
                etiquette.situation,
                ...etiquette.guidelines,
                ...(etiquette.taboos || [])
            ]);
            // Check for situation-specific queries
            if (query.includes(etiquette.situation.toLowerCase())) {
                relevanceScore += 0.4;
            }
            if (relevanceScore > 0.2) {
                guidance.push({
                    type: 'etiquette',
                    title: `Etiquette: ${etiquette.situation}`,
                    description: etiquette.guidelines.join('. '),
                    context: etiquette.situation,
                    importance: this.determineBehaviorImportance(etiquette.situation),
                    taboos: etiquette.taboos,
                    relevanceScore: Math.min(relevanceScore, 1.0)
                });
            }
        }
        return guidance;
    }
    /**
     * Process traditions and holidays from the region profile
     */
    processTraditions(keywords, query) {
        const guidance = [];
        const customs = this.regionProfile.customs;
        // Process holidays
        if (customs.holidays) {
            for (const holiday of customs.holidays) {
                const relevanceScore = this.calculateRelevanceScore(keywords, [holiday]);
                if (relevanceScore > 0.3 || query.includes(holiday.toLowerCase())) {
                    guidance.push({
                        type: 'tradition',
                        title: `Holiday: ${holiday}`,
                        description: `${holiday} is celebrated in ${this.regionProfile.name}`,
                        context: 'holidays and celebrations',
                        importance: 'medium',
                        relevanceScore: Math.max(relevanceScore, 0.5)
                    });
                }
            }
        }
        // Process traditions
        if (customs.traditions) {
            for (const tradition of customs.traditions) {
                const relevanceScore = this.calculateRelevanceScore(keywords, [tradition]);
                if (relevanceScore > 0.3 || query.includes(tradition.toLowerCase())) {
                    guidance.push({
                        type: 'tradition',
                        title: `Tradition: ${tradition}`,
                        description: `${tradition} is a local tradition in ${this.regionProfile.name}`,
                        context: 'local traditions',
                        importance: 'medium',
                        relevanceScore: Math.max(relevanceScore, 0.5)
                    });
                }
            }
        }
        return guidance;
    }
    /**
     * Calculate relevance score based on keyword matches
     */
    calculateRelevanceScore(keywords, targetTexts) {
        if (keywords.length === 0 || targetTexts.length === 0)
            return 0;
        const normalizedTargets = targetTexts.map(text => text.toLowerCase());
        const combinedTarget = normalizedTargets.join(' ');
        let matchCount = 0;
        let totalKeywords = keywords.length;
        for (const keyword of keywords) {
            const normalizedKeyword = keyword.toLowerCase();
            // Direct substring match
            if (combinedTarget.includes(normalizedKeyword)) {
                matchCount += 1;
            }
            else {
                // Fuzzy match for individual words
                const words = combinedTarget.split(/\s+/);
                for (const word of words) {
                    if (this.calculateFuzzyScore(normalizedKeyword, word) > 0.7) {
                        matchCount += 0.5; // Partial credit for fuzzy matches
                        break;
                    }
                }
            }
        }
        return matchCount / totalKeywords;
    }
    /**
     * Calculate situation relevance for behavior advice
     */
    calculateSituationRelevance(query, situation, keywords) {
        const situationScore = this.calculateFuzzyScore(query, situation.toLowerCase());
        const keywordScore = this.calculateRelevanceScore(keywords, [situation]);
        // Weight situation match more heavily
        return (situationScore * 0.7) + (keywordScore * 0.3);
    }
    /**
     * Calculate context relevance for etiquette guidance
     */
    calculateContextRelevance(context, situation) {
        return this.calculateFuzzyScore(context, situation.toLowerCase());
    }
    /**
     * Calculate fuzzy matching score between two strings
     */
    calculateFuzzyScore(query, target) {
        if (query === target)
            return 1.0;
        if (query.length === 0 || target.length === 0)
            return 0.0;
        // Check for substring matches
        if (target.includes(query) || query.includes(target)) {
            const longer = query.length > target.length ? query : target;
            const shorter = query.length > target.length ? target : query;
            return shorter.length / longer.length;
        }
        // Simple word overlap scoring
        const queryWords = query.split(/\s+/);
        const targetWords = target.split(/\s+/);
        let matches = 0;
        for (const qWord of queryWords) {
            for (const tWord of targetWords) {
                if (qWord === tWord || qWord.includes(tWord) || tWord.includes(qWord)) {
                    matches++;
                    break;
                }
            }
        }
        return matches / Math.max(queryWords.length, targetWords.length);
    }
    /**
     * Determine behavior importance based on situation context
     */
    determineBehaviorImportance(situation) {
        const highImportanceKeywords = ['business', 'formal', 'meeting', 'interview', 'ceremony', 'religious'];
        const mediumImportanceKeywords = ['dining', 'social', 'public', 'transportation', 'shopping'];
        const lowerSituation = situation.toLowerCase();
        if (highImportanceKeywords.some(keyword => lowerSituation.includes(keyword))) {
            return 'high';
        }
        if (mediumImportanceKeywords.some(keyword => lowerSituation.includes(keyword))) {
            return 'medium';
        }
        return 'low';
    }
}
exports.CustomsHandler = CustomsHandler;
//# sourceMappingURL=CustomsHandler.js.map