"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseGenerator = void 0;
const QueryProcessor_1 = require("./QueryProcessor");
class ResponseGenerator {
    constructor() {
        this.regionProfile = null;
    }
    /**
     * Set the active region profile for response generation
     */
    setRegionProfile(profile) {
        this.regionProfile = profile;
    }
    /**
     * Format a culturally-appropriate response based on query analysis and matched data
     */
    formatResponse(queryAnalysis, translations, recommendations, locationInfo, customsGuidance, transportationGuidance) {
        const hasRelevantContext = this.hasRelevantContext(queryAnalysis, translations, recommendations, locationInfo, customsGuidance, transportationGuidance);
        if (!hasRelevantContext) {
            return this.formatContextAbsenceResponse(queryAnalysis);
        }
        const content = this.generateResponseContent(queryAnalysis, translations, recommendations, locationInfo, customsGuidance, transportationGuidance);
        const culturalContext = this.addCulturalContext(queryAnalysis.category);
        return {
            content,
            category: queryAnalysis.category,
            hasRelevantContext: true,
            culturalContext,
            recommendations,
            translations,
            locationInfo,
            customsGuidance,
            transportationGuidance
        };
    }
    /**
     * Check if there is relevant context for the query
     */
    hasRelevantContext(queryAnalysis, translations, recommendations, locationInfo, customsGuidance, transportationGuidance) {
        if (!this.regionProfile) {
            return false;
        }
        // Check if we have any relevant data for this query
        const hasTranslations = !!(translations && translations.length > 0);
        const hasRecommendations = !!(recommendations && recommendations.length > 0);
        const hasLocationInfo = !!(locationInfo && locationInfo.length > 0);
        const hasCustomsGuidance = !!(customsGuidance && customsGuidance.length > 0);
        const hasTransportationGuidance = !!(transportationGuidance && transportationGuidance.length > 0);
        return hasTranslations || hasRecommendations || hasLocationInfo || hasCustomsGuidance || hasTransportationGuidance;
    }
    /**
     * Format response when no relevant context is available
     */
    formatContextAbsenceResponse(queryAnalysis) {
        const regionName = this.regionProfile?.name || 'this region';
        let content = `I don't have specific information about "${queryAnalysis.originalQuery}" for ${regionName}. `;
        switch (queryAnalysis.category) {
            case QueryProcessor_1.QueryCategory.SLANG:
                content += 'This might be a term that\'s not commonly used in this area, or it could be from a different region or time period.';
                break;
            case QueryProcessor_1.QueryCategory.FOOD:
                content += 'This food item or restaurant might not be a local specialty, or it could be from a different cultural context.';
                break;
            case QueryProcessor_1.QueryCategory.GEOGRAPHY:
                content += 'This location might not be a well-known landmark or neighborhood in this area.';
                break;
            case QueryProcessor_1.QueryCategory.CUSTOMS:
                content += 'This cultural practice might not be specific to this region, or it could be from a different cultural context.';
                break;
            case QueryProcessor_1.QueryCategory.TRANSPORTATION:
                content += 'This transportation option might not be available or commonly used in this area.';
                break;
            default:
                content += 'This might be outside the scope of local cultural knowledge I have for this region.';
        }
        content += ' You might want to try asking about something more specific to the local culture.';
        return {
            content,
            category: queryAnalysis.category,
            hasRelevantContext: false
        };
    }
    /**
     * Generate the main response content
     */
    generateResponseContent(queryAnalysis, translations, recommendations, locationInfo, customsGuidance, transportationGuidance) {
        let content = '';
        // Handle translations (slang queries)
        if (translations && translations.length > 0) {
            content += this.formatTranslations(translations);
        }
        // Handle customs guidance
        if (customsGuidance && customsGuidance.length > 0) {
            if (content)
                content += '\n\n';
            content += this.formatCustomsGuidance(customsGuidance);
        }
        // Handle transportation guidance
        if (transportationGuidance && transportationGuidance.length > 0) {
            if (content)
                content += '\n\n';
            content += this.formatTransportationGuidance(transportationGuidance);
        }
        // Handle recommendations (food, customs, etc.)
        if (recommendations && recommendations.length > 0) {
            if (content)
                content += '\n\n';
            content += this.formatRecommendations(recommendations, queryAnalysis.category);
        }
        // Handle location information
        if (locationInfo && locationInfo.length > 0) {
            if (content)
                content += '\n\n';
            content += this.formatLocationInfo(locationInfo);
        }
        return content;
    }
    /**
     * Format translation results
     */
    formatTranslations(translations) {
        if (translations.length === 1) {
            const t = translations[0];
            let result = `"${t.term}" means: ${t.definition}`;
            if (t.usage) {
                result += `\n\nUsage: ${t.usage}`;
            }
            if (t.examples && t.examples.length > 0) {
                result += `\n\nExamples:\n${t.examples.map(ex => `• ${ex}`).join('\n')}`;
            }
            if (t.formality !== 'casual') {
                result += `\n\nNote: This is ${t.formality} language.`;
            }
            return result;
        }
        else {
            let result = 'Here are the translations I found:\n\n';
            translations.forEach((t, index) => {
                result += `${index + 1}. "${t.term}": ${t.definition}`;
                if (t.formality !== 'casual') {
                    result += ` (${t.formality})`;
                }
                result += '\n';
            });
            return result.trim();
        }
    }
    /**
     * Format recommendations by category
     */
    formatRecommendations(recommendations, category) {
        const categorizedRecs = this.categorizeRecommendations(recommendations);
        let result = '';
        switch (category) {
            case QueryProcessor_1.QueryCategory.FOOD:
                result = 'Here are some local food recommendations:\n\n';
                break;
            case QueryProcessor_1.QueryCategory.GEOGRAPHY:
                result = 'Here are some places you might be interested in:\n\n';
                break;
            case QueryProcessor_1.QueryCategory.CUSTOMS:
                result = 'Here\'s some cultural guidance:\n\n';
                break;
            case QueryProcessor_1.QueryCategory.TRANSPORTATION:
                result = 'Here\'s some transportation information:\n\n';
                break;
            default:
                result = 'Here are some local recommendations:\n\n';
        }
        // Group by category and format
        for (const [cat, recs] of Object.entries(categorizedRecs)) {
            if (recs.length > 0) {
                result += `**${this.capitalizeCategory(cat)}:**\n`;
                recs.forEach(rec => {
                    result += `• ${rec.name}: ${rec.description}`;
                    if (rec.culturalContext) {
                        result += ` (${rec.culturalContext})`;
                    }
                    result += '\n';
                });
                result += '\n';
            }
        }
        return result.trim();
    }
    /**
     * Format customs guidance
     */
    formatCustomsGuidance(guidance) {
        let result = 'Here\'s some cultural guidance:\n\n';
        guidance.forEach(guide => {
            result += `**${guide.title}**\n`;
            result += `${guide.description}\n`;
            if (guide.importance === 'high') {
                result += `⚠️ This is considered very important in the local culture.\n`;
            }
            if (guide.examples && guide.examples.length > 0) {
                result += `Examples: ${guide.examples.join(', ')}\n`;
            }
            if (guide.taboos && guide.taboos.length > 0) {
                result += `⚠️ Avoid: ${guide.taboos.join(', ')}\n`;
            }
            result += '\n';
        });
        return result.trim();
    }
    /**
     * Format transportation guidance
     */
    formatTransportationGuidance(guidance) {
        let result = 'Here\'s transportation information with cultural context:\n\n';
        guidance.forEach(guide => {
            result += `**${guide.title}**\n`;
            result += `${guide.description}\n`;
            if (guide.culturalNorms.length > 0) {
                result += `Cultural norms: ${guide.culturalNorms.join('. ')}\n`;
            }
            if (guide.practicalTips.length > 0) {
                result += `Tips: ${guide.practicalTips.join('. ')}\n`;
            }
            result += '\n';
        });
        return result.trim();
    }
    formatLocationInfo(locationInfo) {
        let result = 'Here\'s what I found about that location:\n\n';
        locationInfo.forEach(info => {
            result += `**${info.name}** (${info.type})\n`;
            result += `${info.description}\n`;
            if (info.location) {
                result += `Location: ${info.location}\n`;
            }
            if (info.culturalSignificance) {
                result += `Cultural significance: ${info.culturalSignificance}\n`;
            }
            if (info.characteristics && info.characteristics.length > 0) {
                result += `Characteristics: ${info.characteristics.join(', ')}\n`;
            }
            result += '\n';
        });
        return result.trim();
    }
    /**
     * Add cultural context to responses
     */
    addCulturalContext(category) {
        if (!this.regionProfile) {
            return '';
        }
        const regionName = this.regionProfile.name;
        switch (category) {
            case QueryProcessor_1.QueryCategory.SLANG:
                return `This information is specific to ${regionName} slang and local expressions.`;
            case QueryProcessor_1.QueryCategory.FOOD:
                return `These recommendations reflect ${regionName}'s local food culture and dining customs.`;
            case QueryProcessor_1.QueryCategory.GEOGRAPHY:
                return `This information covers locations and areas within ${regionName}.`;
            case QueryProcessor_1.QueryCategory.CUSTOMS:
                return `This guidance is based on ${regionName}'s cultural norms and social practices.`;
            case QueryProcessor_1.QueryCategory.TRANSPORTATION:
                return `This information reflects transportation options and norms in ${regionName}.`;
            default:
                return `This information is specific to ${regionName}'s local culture.`;
        }
    }
    /**
     * Categorize recommendations for better organization
     */
    categorizeRecommendations(recommendations) {
        const categorized = Object.create(null);
        recommendations.forEach(rec => {
            const category = rec.category || 'general';
            if (!categorized[category]) {
                categorized[category] = [];
            }
            categorized[category].push(rec);
        });
        // Sort each category by relevance score
        for (const category in categorized) {
            if (Object.prototype.hasOwnProperty.call(categorized, category)) {
                categorized[category].sort((a, b) => b.relevanceScore - a.relevanceScore);
            }
        }
        return categorized;
    }
    /**
     * Capitalize category names for display
     */
    capitalizeCategory(category) {
        return category.split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
}
exports.ResponseGenerator = ResponseGenerator;
//# sourceMappingURL=ResponseGenerator.js.map