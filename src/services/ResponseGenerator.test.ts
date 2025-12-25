import * as fc from 'fast-check';
import { ResponseGenerator } from './ResponseGenerator';
import { QueryProcessor, QueryCategory } from './QueryProcessor';
import { RegionProfile } from '../models/RegionProfile';

describe('ResponseGenerator', () => {
  let responseGenerator: ResponseGenerator;
  let queryProcessor: QueryProcessor;

  beforeEach(() => {
    responseGenerator = new ResponseGenerator();
    queryProcessor = new QueryProcessor();
  });

  /**
   * **Feature: local-culture-assistant, Property 7: Context absence graceful handling**
   * **Validates: Requirements 1.5**
   */
  describe('Property 7: Context absence graceful handling', () => {
    it('should indicate limitation and avoid region-specific information when no relevant context exists', () => {
      fc.assert(fc.property(
        fc.record({
          query: fc.string({ minLength: 1, maxLength: 100 }),
          category: fc.constantFrom(...Object.values(QueryCategory)),
          hasProfile: fc.boolean(),
          hasEmptyProfile: fc.boolean()
        }),
        ({ query, category, hasProfile, hasEmptyProfile }) => {
          // Set up the scenario - either no profile or empty profile data
          if (hasProfile && !hasEmptyProfile) {
            // Create a profile but with empty data sections
            const emptyProfile: RegionProfile = {
              name: 'Test Region',
              description: 'Test description',
              slang: {},
              food: { dishes: [], restaurants: [], foodCustoms: [], dietaryNorms: [] },
              geography: { 
                neighborhoods: [], 
                landmarks: [], 
                transportation: [], 
                climate: { 
                  generalDescription: 'temperate', 
                  seasons: {} 
                } 
              },
              customs: { socialNorms: [], etiquette: [], holidays: [] },
              transportation: { 
                publicTransit: { systems: [], culturalNorms: [], tips: [] }, 
                rideshare: { popular: [], etiquette: [] }, 
                walking: { walkability: 'moderate', safetyTips: [] },
                cycling: { infrastructure: 'basic', culturalNotes: [] }
              }
            };
            responseGenerator.setRegionProfile(emptyProfile);
          } else {
            responseGenerator.setRegionProfile(null);
          }

          const queryAnalysis = {
            originalQuery: query,
            category,
            keywords: [query.toLowerCase()],
            intent: 'test_intent',
            confidence: 0.8
          };

          // Call formatResponse with no matching data (empty arrays)
          const response = responseGenerator.formatResponse(
            queryAnalysis,
            [], // no translations
            [], // no recommendations  
            []  // no location info
          );

          // Property: When no relevant context exists, should indicate limitation
          expect(response.hasRelevantContext).toBe(false);
          
          // Should contain indication of limitation
          expect(response.content.toLowerCase()).toMatch(/don't have|not available|might not be|outside the scope/);
          
          // Should mention the region or indicate general limitation
          expect(response.content.toLowerCase()).toMatch(/region|area|local|cultural/);
          
          // Should not contain region-specific claims or definitive cultural information
          expect(response.content).not.toMatch(/definitely|always|never|all locals|everyone here/);
          
          // Should suggest alternative or acknowledge limitation
          expect(response.content.toLowerCase()).toMatch(/might want to|try asking|could be/);
          
          // Should not have cultural context when no relevant data
          expect(response.culturalContext).toBeUndefined();
          
          // Should not have recommendation arrays when no context
          expect(response.recommendations).toBeUndefined();
          expect(response.translations).toBeUndefined();
          expect(response.locationInfo).toBeUndefined();
        }
      ), { numRuns: 100 });
    });
  });

  /**
   * **Feature: local-culture-assistant, Property 9: Response formatting consistency**
   * **Validates: Requirements 4.2, 4.3**
   */
  describe('Property 9: Response formatting consistency', () => {
    it('should properly format and organize responses by category when displaying multiple results', () => {
      fc.assert(fc.property(
        fc.record({
          query: fc.string({ minLength: 3, maxLength: 100 }).filter(s => s.trim().length > 2),
          category: fc.constantFrom(...Object.values(QueryCategory)),
          translations: fc.array(fc.record({
            term: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length > 1),
            definition: fc.string({ minLength: 5, maxLength: 200 }).filter(s => s.trim().length > 4),
            usage: fc.string({ minLength: 3, maxLength: 100 }).filter(s => s.trim().length > 2),
            examples: fc.array(fc.string({ minLength: 3, maxLength: 100 }).filter(s => s.trim().length > 2), { maxLength: 3 }),
            formality: fc.constantFrom('casual' as const, 'informal' as const, 'offensive' as const),
            confidence: fc.float({ min: 0, max: 1 })
          }), { maxLength: 5 }),
          recommendations: fc.array(fc.record({
            name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length > 1),
            type: fc.string({ minLength: 2, maxLength: 20 }).filter(s => s.trim().length > 1),
            description: fc.string({ minLength: 5, maxLength: 200 }).filter(s => s.trim().length > 4),
            category: fc.string({ minLength: 2, maxLength: 30 }).filter(s => s.trim().length > 1),
            relevanceScore: fc.float({ min: 0, max: 1 }),
            culturalContext: fc.option(fc.string({ minLength: 3, maxLength: 100 }).filter(s => s.trim().length > 2), { nil: undefined })
          }), { maxLength: 10 }),
          locationInfo: fc.array(fc.record({
            name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length > 1),
            type: fc.constantFrom('neighborhood' as const, 'landmark' as const, 'general' as const),
            description: fc.string({ minLength: 5, maxLength: 200 }).filter(s => s.trim().length > 4),
            location: fc.option(fc.string({ minLength: 3, maxLength: 100 }).filter(s => s.trim().length > 2), { nil: undefined }),
            culturalSignificance: fc.option(fc.string({ minLength: 3, maxLength: 100 }).filter(s => s.trim().length > 2), { nil: undefined }),
            characteristics: fc.option(fc.array(fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length > 1), { maxLength: 5 }), { nil: undefined }),
            relevanceScore: fc.float({ min: 0, max: 1 })
          }), { maxLength: 5 })
        }),
        ({ query, category, translations, recommendations, locationInfo }) => {
          // Set up a region profile
          const testProfile: RegionProfile = {
            name: 'Test Region',
            description: 'Test description',
            slang: {},
            food: { dishes: [], restaurants: [], foodCustoms: [], dietaryNorms: [] },
            geography: { 
              neighborhoods: [], 
              landmarks: [], 
              transportation: [], 
              climate: { 
                generalDescription: 'temperate', 
                seasons: {} 
              } 
            },
            customs: { socialNorms: [], etiquette: [], holidays: [] },
            transportation: { 
              publicTransit: { systems: [], culturalNorms: [], tips: [] }, 
              rideshare: { popular: [], etiquette: [] }, 
              walking: { walkability: 'moderate', safetyTips: [] },
              cycling: { infrastructure: 'basic', culturalNotes: [] }
            }
          };
          responseGenerator.setRegionProfile(testProfile);

          const queryAnalysis = {
            originalQuery: query,
            category,
            keywords: [query.toLowerCase()],
            intent: 'test_intent',
            confidence: 0.8
          };

          // Only test when we have some data to format
          const hasData = translations.length > 0 || recommendations.length > 0 || locationInfo.length > 0;
          if (!hasData) return; // Skip empty cases for this property

          const response = responseGenerator.formatResponse(
            queryAnalysis,
            translations.length > 0 ? translations : undefined,
            recommendations.length > 0 ? recommendations : undefined,
            locationInfo.length > 0 ? locationInfo : undefined
          );

          // Property: Response should be properly formatted and organized
          expect(response.content).toBeDefined();
          expect(response.content.length).toBeGreaterThan(0);
          
          // Should have consistent category assignment
          expect(response.category).toBe(category);
          
          // Should indicate relevant context when data is provided
          expect(response.hasRelevantContext).toBe(true);
          
          // When translations are provided, should format them properly
          if (translations.length > 0) {
            expect(response.translations).toBeDefined();
            expect(response.translations).toHaveLength(translations.length);
            
            // Content should contain translation information
            translations.forEach(t => {
              expect(response.content).toContain(t.term);
              expect(response.content).toContain(t.definition.trim());
            });
          }
          
          // When recommendations are provided, should organize by category
          if (recommendations.length > 0) {
            expect(response.recommendations).toBeDefined();
            expect(response.recommendations).toHaveLength(recommendations.length);
            
            // Content should contain recommendation information
            recommendations.forEach(rec => {
              expect(response.content).toContain(rec.name);
              expect(response.content).toContain(rec.description.trim());
            });
            
            // Should organize multiple recommendations by category
            if (recommendations.length > 1) {
              const categories = [...new Set(recommendations.map(r => r.category))];
              if (categories.length > 1) {
                // Should have category headers when multiple categories exist
                categories.forEach(cat => {
                  const capitalizedCat = cat.split(' ')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');
                  // Escape special regex characters
                  const escapedCat = capitalizedCat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                  expect(response.content).toMatch(new RegExp(`\\*\\*${escapedCat}:\\*\\*`, 'i'));
                });
              }
            }
          }
          
          // When location info is provided, should format it properly
          if (locationInfo.length > 0) {
            expect(response.locationInfo).toBeDefined();
            expect(response.locationInfo).toHaveLength(locationInfo.length);
            
            locationInfo.forEach(loc => {
              expect(response.content).toContain(loc.name);
              expect(response.content).toContain(loc.description);
              expect(response.content).toContain(loc.type);
            });
          }
          
          // Should have cultural context when region profile is set
          expect(response.culturalContext).toBeDefined();
          expect(response.culturalContext).toContain('Test Region');
        }
      ), { numRuns: 100 });
    });
  });
});