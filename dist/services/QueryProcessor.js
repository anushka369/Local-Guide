"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryProcessor = exports.QueryCategory = void 0;
var QueryCategory;
(function (QueryCategory) {
    QueryCategory["SLANG"] = "slang";
    QueryCategory["FOOD"] = "food";
    QueryCategory["GEOGRAPHY"] = "geography";
    QueryCategory["CUSTOMS"] = "customs";
    QueryCategory["TRANSPORTATION"] = "transportation";
    QueryCategory["GENERAL"] = "general";
})(QueryCategory || (exports.QueryCategory = QueryCategory = {}));
class QueryProcessor {
    constructor() {
        this.slangKeywords = [
            'slang', 'meaning', 'translate', 'what does', 'definition', 'term', 'phrase', 'say', 'expression'
        ];
        this.foodKeywords = [
            'food', 'eat', 'restaurant', 'dish', 'cuisine', 'meal', 'dining', 'hungry', 'taste', 'flavor',
            'breakfast', 'lunch', 'dinner', 'snack', 'drink', 'beverage', 'local food', 'specialty'
        ];
        this.geographyKeywords = [
            'where', 'location', 'neighborhood', 'area', 'district', 'place', 'landmark', 'address',
            'directions', 'map', 'near', 'close', 'around', 'geography', 'region', 'zone'
        ];
        this.customsKeywords = [
            'custom', 'tradition', 'culture', 'etiquette', 'behavior', 'social', 'norm', 'polite',
            'rude', 'appropriate', 'holiday', 'celebration', 'ritual', 'practice', 'manner'
        ];
        this.transportationKeywords = [
            'transport', 'transportation', 'travel', 'bus', 'train', 'subway', 'metro', 'taxi',
            'uber', 'lyft', 'bike', 'walk', 'drive', 'car', 'public transit', 'commute', 'get around'
        ];
    }
    /**
     * Process a user query and return analysis results
     */
    processQuery(input) {
        // Handle null, undefined, or non-string inputs
        if (input === null || input === undefined) {
            return {
                originalQuery: input,
                category: QueryCategory.GENERAL,
                keywords: [],
                intent: 'general_inquiry',
                confidence: 0.1
            };
        }
        // Convert to string if not already
        const inputStr = String(input);
        const normalizedInput = inputStr.toLowerCase().trim();
        // Handle empty or whitespace-only input
        if (normalizedInput === '') {
            return {
                originalQuery: inputStr,
                category: QueryCategory.GENERAL,
                keywords: [],
                intent: 'general_inquiry',
                confidence: 0.1
            };
        }
        try {
            const keywords = this.extractKeywords(normalizedInput);
            const category = this.categorizeQuery(normalizedInput, keywords);
            const intent = this.determineIntent(normalizedInput, category);
            const confidence = this.calculateConfidence(normalizedInput, category, keywords);
            return {
                originalQuery: inputStr,
                category,
                keywords,
                intent,
                confidence
            };
        }
        catch (error) {
            // Fallback for any processing errors
            return {
                originalQuery: inputStr,
                category: QueryCategory.GENERAL,
                keywords: [],
                intent: 'general_inquiry',
                confidence: 0.1
            };
        }
    }
    /**
     * Categorize a query into one of the supported types
     */
    categorizeQuery(query, keywords) {
        const queryKeywords = keywords || this.extractKeywords(query);
        const scores = new Map();
        // Initialize scores
        scores.set(QueryCategory.SLANG, 0);
        scores.set(QueryCategory.FOOD, 0);
        scores.set(QueryCategory.GEOGRAPHY, 0);
        scores.set(QueryCategory.CUSTOMS, 0);
        scores.set(QueryCategory.TRANSPORTATION, 0);
        // Score based on keyword matches
        for (const keyword of queryKeywords) {
            if (this.slangKeywords.some(k => keyword.includes(k) || k.includes(keyword))) {
                scores.set(QueryCategory.SLANG, scores.get(QueryCategory.SLANG) + 1);
            }
            if (this.foodKeywords.some(k => keyword.includes(k) || k.includes(keyword))) {
                scores.set(QueryCategory.FOOD, scores.get(QueryCategory.FOOD) + 1);
            }
            if (this.geographyKeywords.some(k => keyword.includes(k) || k.includes(keyword))) {
                scores.set(QueryCategory.GEOGRAPHY, scores.get(QueryCategory.GEOGRAPHY) + 1);
            }
            if (this.customsKeywords.some(k => keyword.includes(k) || k.includes(keyword))) {
                scores.set(QueryCategory.CUSTOMS, scores.get(QueryCategory.CUSTOMS) + 1);
            }
            if (this.transportationKeywords.some(k => keyword.includes(k) || k.includes(keyword))) {
                scores.set(QueryCategory.TRANSPORTATION, scores.get(QueryCategory.TRANSPORTATION) + 1);
            }
        }
        // Additional pattern-based scoring
        if (query.includes('what does') || query.includes('what is') || query.includes('meaning of')) {
            scores.set(QueryCategory.SLANG, scores.get(QueryCategory.SLANG) + 2);
        }
        if (query.includes('where to') || query.includes('how to get') || query.includes('directions')) {
            scores.set(QueryCategory.GEOGRAPHY, scores.get(QueryCategory.GEOGRAPHY) + 2);
        }
        if (query.includes('should i') || query.includes('is it okay') || query.includes('appropriate')) {
            scores.set(QueryCategory.CUSTOMS, scores.get(QueryCategory.CUSTOMS) + 2);
        }
        // Find the category with the highest score
        let maxScore = 0;
        let bestCategory = QueryCategory.GENERAL;
        for (const [category, score] of scores.entries()) {
            if (score > maxScore) {
                maxScore = score;
                bestCategory = category;
            }
        }
        return bestCategory;
    }
    /**
     * Extract relevant keywords from a query
     */
    extractKeywords(query) {
        // Handle null, undefined, or empty input
        if (!query || typeof query !== 'string') {
            return [];
        }
        const normalizedQuery = query.toLowerCase().trim();
        // Handle empty or whitespace-only input
        if (normalizedQuery === '') {
            return [];
        }
        // Remove common stop words
        const stopWords = new Set([
            'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he', 'in', 'is', 'it',
            'its', 'of', 'on', 'that', 'the', 'to', 'was', 'will', 'with', 'can', 'could', 'would', 'should'
        ]);
        try {
            // Split into words and filter
            const words = normalizedQuery
                .replace(/[^\w\s]/g, ' ') // Replace punctuation with spaces
                .split(/\s+/)
                .filter(word => word.length > 1 && !stopWords.has(word))
                .slice(0, 20); // Limit to prevent excessive processing
            // Extract phrases (2-3 word combinations that might be meaningful)
            const phrases = [];
            for (let i = 0; i < Math.min(words.length - 1, 10); i++) { // Limit phrase extraction
                phrases.push(`${words[i]} ${words[i + 1]}`);
                if (i < words.length - 2) {
                    phrases.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
                }
            }
            return [...words, ...phrases].slice(0, 50); // Limit total keywords
        }
        catch (error) {
            // Fallback for any processing errors
            return [];
        }
    }
    /**
     * Determine the specific intent within a category
     */
    determineIntent(query, category) {
        const normalizedQuery = query.toLowerCase();
        switch (category) {
            case QueryCategory.SLANG:
                if (normalizedQuery.includes('what does') || normalizedQuery.includes('meaning')) {
                    return 'translate_term';
                }
                if (normalizedQuery.includes('how to say') || normalizedQuery.includes('how do you say')) {
                    return 'find_equivalent';
                }
                return 'general_slang';
            case QueryCategory.FOOD:
                if (normalizedQuery.includes('where') || normalizedQuery.includes('restaurant')) {
                    return 'find_restaurant';
                }
                if (normalizedQuery.includes('what to eat') || normalizedQuery.includes('recommend')) {
                    return 'food_recommendation';
                }
                if (normalizedQuery.includes('dish') || normalizedQuery.includes('specialty')) {
                    return 'dish_information';
                }
                return 'general_food';
            case QueryCategory.GEOGRAPHY:
                if (normalizedQuery.includes('where is') || normalizedQuery.includes('location')) {
                    return 'find_location';
                }
                if (normalizedQuery.includes('directions') || normalizedQuery.includes('how to get')) {
                    return 'get_directions';
                }
                if (normalizedQuery.includes('neighborhood') || normalizedQuery.includes('area')) {
                    return 'area_information';
                }
                return 'general_geography';
            case QueryCategory.CUSTOMS:
                if (normalizedQuery.includes('should i') || normalizedQuery.includes('appropriate')) {
                    return 'behavior_guidance';
                }
                if (normalizedQuery.includes('tradition') || normalizedQuery.includes('holiday')) {
                    return 'cultural_tradition';
                }
                if (normalizedQuery.includes('etiquette') || normalizedQuery.includes('polite')) {
                    return 'etiquette_advice';
                }
                return 'general_customs';
            case QueryCategory.TRANSPORTATION:
                if (normalizedQuery.includes('how to get') || normalizedQuery.includes('travel')) {
                    return 'travel_advice';
                }
                if (normalizedQuery.includes('public') || normalizedQuery.includes('bus') || normalizedQuery.includes('train')) {
                    return 'public_transit';
                }
                if (normalizedQuery.includes('taxi') || normalizedQuery.includes('uber') || normalizedQuery.includes('lyft')) {
                    return 'rideshare_info';
                }
                return 'general_transportation';
            default:
                return 'general_inquiry';
        }
    }
    /**
     * Calculate confidence score for the categorization
     */
    calculateConfidence(query, category, keywords) {
        let confidence = 0.5; // Base confidence
        // Increase confidence based on keyword matches
        const relevantKeywords = this.getRelevantKeywords(category);
        const matchCount = keywords.filter(keyword => relevantKeywords.some(k => keyword.includes(k) || k.includes(keyword))).length;
        confidence += Math.min(matchCount * 0.1, 0.3);
        // Increase confidence for specific patterns
        const normalizedQuery = query.toLowerCase();
        if (category === QueryCategory.SLANG && (normalizedQuery.includes('what does') || normalizedQuery.includes('meaning'))) {
            confidence += 0.2;
        }
        if (category === QueryCategory.GEOGRAPHY && (normalizedQuery.includes('where') || normalizedQuery.includes('location'))) {
            confidence += 0.2;
        }
        if (category === QueryCategory.FOOD && (normalizedQuery.includes('eat') || normalizedQuery.includes('food'))) {
            confidence += 0.2;
        }
        return Math.min(confidence, 1.0);
    }
    /**
     * Get relevant keywords for a specific category
     */
    getRelevantKeywords(category) {
        switch (category) {
            case QueryCategory.SLANG:
                return this.slangKeywords;
            case QueryCategory.FOOD:
                return this.foodKeywords;
            case QueryCategory.GEOGRAPHY:
                return this.geographyKeywords;
            case QueryCategory.CUSTOMS:
                return this.customsKeywords;
            case QueryCategory.TRANSPORTATION:
                return this.transportationKeywords;
            default:
                return [];
        }
    }
}
exports.QueryProcessor = QueryProcessor;
//# sourceMappingURL=QueryProcessor.js.map