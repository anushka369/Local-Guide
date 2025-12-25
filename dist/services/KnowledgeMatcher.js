"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KnowledgeMatcher = void 0;
const QueryProcessor_1 = require("./QueryProcessor");
class KnowledgeMatcher {
    constructor() {
        this.regionProfile = null;
    }
    /**
     * Set the active region profile for matching
     */
    setRegionProfile(profile) {
        this.regionProfile = profile;
    }
    /**
     * Find slang translation with fuzzy matching
     */
    findSlangTranslation(term) {
        if (!this.regionProfile) {
            return null;
        }
        const slangDict = this.regionProfile.slang;
        // Direct match first (case-insensitive but preserve whitespace)
        for (const [slangTerm, entry] of Object.entries(slangDict)) {
            if (slangTerm.toLowerCase() === term.toLowerCase()) {
                return {
                    term: slangTerm,
                    definition: entry.definition,
                    usage: entry.usage,
                    examples: entry.examples,
                    formality: entry.formality,
                    confidence: 1.0
                };
            }
        }
        // Fuzzy matching - partial matches (now with trimmed versions)
        const normalizedTerm = term.toLowerCase().trim();
        const fuzzyMatches = [];
        for (const [slangTerm, entry] of Object.entries(slangDict)) {
            const score = this.calculateFuzzyScore(normalizedTerm, slangTerm.toLowerCase().trim());
            if (score > 0.6) { // Threshold for fuzzy matching
                fuzzyMatches.push({ term: slangTerm, entry, score });
            }
        }
        // Sort by score and return best match
        if (fuzzyMatches.length > 0) {
            fuzzyMatches.sort((a, b) => b.score - a.score);
            const best = fuzzyMatches[0];
            return {
                term: best.term,
                definition: best.entry.definition,
                usage: best.entry.usage,
                examples: best.entry.examples,
                formality: best.entry.formality,
                confidence: best.score
            };
        }
        return null;
    }
    /**
     * Get recommendations for food, places, and activities
     */
    getRecommendations(category, keywords = [], preferences) {
        if (!this.regionProfile) {
            return [];
        }
        const recommendations = [];
        switch (category) {
            case QueryProcessor_1.QueryCategory.FOOD:
                recommendations.push(...this.getFoodRecommendations(keywords, preferences));
                break;
            case QueryProcessor_1.QueryCategory.GEOGRAPHY:
                recommendations.push(...this.getLocationRecommendations(keywords, preferences));
                break;
            case QueryProcessor_1.QueryCategory.CUSTOMS:
                recommendations.push(...this.getCustomsRecommendations(keywords, preferences));
                break;
            case QueryProcessor_1.QueryCategory.TRANSPORTATION:
                recommendations.push(...this.getTransportationRecommendations(keywords, preferences));
                break;
            default:
                // For general queries, return mixed recommendations
                recommendations.push(...this.getFoodRecommendations(keywords, preferences).slice(0, 2));
                recommendations.push(...this.getLocationRecommendations(keywords, preferences).slice(0, 2));
                break;
        }
        // Sort by relevance score
        return recommendations.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }
    /**
     * Search for geographic information
     */
    searchGeography(location) {
        if (!this.regionProfile) {
            return [];
        }
        const normalizedLocation = location.toLowerCase().trim();
        const results = [];
        // Search neighborhoods
        for (const neighborhood of this.regionProfile.geography.neighborhoods) {
            const score = this.calculateLocationRelevance(normalizedLocation, neighborhood.name, neighborhood.description);
            if (score > 0.3) {
                results.push({
                    name: neighborhood.name,
                    type: 'neighborhood',
                    description: neighborhood.description,
                    characteristics: neighborhood.characteristics,
                    relevanceScore: score
                });
            }
        }
        // Search landmarks
        for (const landmark of this.regionProfile.geography.landmarks) {
            const score = this.calculateLocationRelevance(normalizedLocation, landmark.name, landmark.description);
            if (score > 0.3) {
                results.push({
                    name: landmark.name,
                    type: 'landmark',
                    description: landmark.description,
                    location: landmark.location,
                    culturalSignificance: landmark.culturalSignificance,
                    relevanceScore: score
                });
            }
        }
        return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }
    /**
     * Get food-related recommendations
     */
    getFoodRecommendations(keywords, preferences) {
        const recommendations = [];
        const food = this.regionProfile.food;
        // Recommend dishes
        for (const dish of food.dishes) {
            const relevanceScore = this.calculateRelevanceScore(keywords, [
                dish.name,
                dish.description,
                dish.category,
                ...(dish.ingredients || [])
            ]);
            if (relevanceScore > 0.2) {
                recommendations.push({
                    name: dish.name,
                    type: 'dish',
                    description: dish.description,
                    category: dish.category,
                    relevanceScore,
                    culturalContext: dish.culturalSignificance
                });
            }
        }
        // Recommend restaurants
        for (const restaurant of food.restaurants) {
            const relevanceScore = this.calculateRelevanceScore(keywords, [
                restaurant.name,
                restaurant.type,
                restaurant.description
            ]);
            if (relevanceScore > 0.2) {
                recommendations.push({
                    name: restaurant.name,
                    type: 'restaurant',
                    description: restaurant.description,
                    category: restaurant.type,
                    relevanceScore,
                    culturalContext: restaurant.culturalNote
                });
            }
        }
        return recommendations;
    }
    /**
     * Get location-based recommendations
     */
    getLocationRecommendations(keywords, preferences) {
        const recommendations = [];
        const geography = this.regionProfile.geography;
        // Recommend neighborhoods
        for (const neighborhood of geography.neighborhoods) {
            const relevanceScore = this.calculateRelevanceScore(keywords, [
                neighborhood.name,
                neighborhood.description,
                ...neighborhood.characteristics
            ]);
            if (relevanceScore > 0.2) {
                recommendations.push({
                    name: neighborhood.name,
                    type: 'neighborhood',
                    description: neighborhood.description,
                    category: 'area',
                    relevanceScore
                });
            }
        }
        // Recommend landmarks
        for (const landmark of geography.landmarks) {
            const relevanceScore = this.calculateRelevanceScore(keywords, [
                landmark.name,
                landmark.type,
                landmark.description
            ]);
            if (relevanceScore > 0.2) {
                recommendations.push({
                    name: landmark.name,
                    type: 'landmark',
                    description: landmark.description,
                    category: landmark.type,
                    relevanceScore,
                    culturalContext: landmark.culturalSignificance
                });
            }
        }
        return recommendations;
    }
    /**
     * Get customs-related recommendations
     */
    getCustomsRecommendations(keywords, preferences) {
        const recommendations = [];
        const customs = this.regionProfile.customs;
        // Recommend social norms
        for (const norm of customs.socialNorms || []) {
            const relevanceScore = this.calculateRelevanceScore(keywords, [norm.context, norm.description]);
            if (relevanceScore > 0.3) {
                recommendations.push({
                    name: 'Social Norm',
                    type: 'custom',
                    description: norm.description,
                    category: 'social behavior',
                    relevanceScore
                });
            }
        }
        // Recommend etiquette
        for (const etiquette of customs.etiquette || []) {
            const relevanceScore = this.calculateRelevanceScore(keywords, [etiquette.situation, ...etiquette.guidelines]);
            if (relevanceScore > 0.3) {
                recommendations.push({
                    name: 'Etiquette Tip',
                    type: 'custom',
                    description: `${etiquette.situation}: ${etiquette.guidelines.join(', ')}`,
                    category: 'etiquette',
                    relevanceScore
                });
            }
        }
        return recommendations;
    }
    /**
     * Get transportation-related recommendations
     */
    getTransportationRecommendations(keywords, preferences) {
        const recommendations = [];
        const transportation = this.regionProfile.transportation;
        // Public transit recommendations
        if (transportation.publicTransit) {
            for (const system of transportation.publicTransit.systems || []) {
                const relevanceScore = this.calculateRelevanceScore(keywords, [system]);
                if (relevanceScore > 0.3) {
                    recommendations.push({
                        name: system,
                        type: 'transit',
                        description: `Public transit system: ${system}`,
                        category: 'public transportation',
                        relevanceScore
                    });
                }
            }
            for (const tip of transportation.publicTransit.tips || []) {
                const relevanceScore = this.calculateRelevanceScore(keywords, [tip]);
                if (relevanceScore > 0.3) {
                    recommendations.push({
                        name: 'Transit Tip',
                        type: 'tip',
                        description: tip,
                        category: 'transportation advice',
                        relevanceScore
                    });
                }
            }
            // Include cultural norms as recommendations
            for (const norm of transportation.publicTransit.culturalNorms || []) {
                const relevanceScore = this.calculateRelevanceScore(keywords, [norm]);
                if (relevanceScore > 0.3) {
                    recommendations.push({
                        name: 'Cultural Norm',
                        type: 'tip',
                        description: norm,
                        category: 'transportation advice',
                        relevanceScore
                    });
                }
            }
        }
        return recommendations;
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
        // Levenshtein distance-based scoring
        const distance = this.levenshteinDistance(query, target);
        const maxLength = Math.max(query.length, target.length);
        return 1 - (distance / maxLength);
    }
    /**
     * Calculate Levenshtein distance between two strings
     */
    levenshteinDistance(str1, str2) {
        const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
        for (let i = 0; i <= str1.length; i++) {
            matrix[0][i] = i;
        }
        for (let j = 0; j <= str2.length; j++) {
            matrix[j][0] = j;
        }
        for (let j = 1; j <= str2.length; j++) {
            for (let i = 1; i <= str1.length; i++) {
                const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
                matrix[j][i] = Math.min(matrix[j][i - 1] + 1, // deletion
                matrix[j - 1][i] + 1, // insertion
                matrix[j - 1][i - 1] + indicator // substitution
                );
            }
        }
        return matrix[str2.length][str1.length];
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
     * Calculate location relevance score
     */
    calculateLocationRelevance(query, name, description) {
        const nameScore = this.calculateFuzzyScore(query, name.toLowerCase());
        const descriptionScore = this.calculateRelevanceScore([query], [description]);
        // Weight name matches more heavily than description matches
        return (nameScore * 0.7) + (descriptionScore * 0.3);
    }
}
exports.KnowledgeMatcher = KnowledgeMatcher;
//# sourceMappingURL=KnowledgeMatcher.js.map