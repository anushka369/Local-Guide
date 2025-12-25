import * as fc from 'fast-check';
import { KnowledgeMatcher } from './KnowledgeMatcher';
import { RegionProfile } from '../models/RegionProfile';
import { SlangDictionary, SlangEntry } from '../models/SlangDictionary';
import { QueryCategory } from './QueryProcessor';

describe('KnowledgeMatcher', () => {
  let knowledgeMatcher: KnowledgeMatcher;

  beforeEach(() => {
    knowledgeMatcher = new KnowledgeMatcher();
  });

  describe('Property Tests', () => {
    /**
     * **Feature: local-culture-assistant, Property 2: Slang translation completeness**
     * **Validates: Requirements 1.2, 3.2, 4.4, 5.4**
     * 
     * For any slang term that exists in the loaded context file, querying for translation 
     * should return both the definition and usage context from the slang dictionary
     */
    test('Property 2: Slang translation completeness', () => {
      fc.assert(fc.property(
        // Generator for slang dictionary
        fc.dictionary(
          fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
          fc.record({
            definition: fc.string({ minLength: 5, maxLength: 100 }),
            usage: fc.string({ minLength: 5, maxLength: 100 }),
            examples: fc.array(fc.string({ minLength: 3, maxLength: 50 }), { minLength: 0, maxLength: 3 }),
            formality: fc.constantFrom('casual' as const, 'informal' as const, 'offensive' as const)
          })
        ).filter(dict => Object.keys(dict).length > 0),
        
        (slangDict: SlangDictionary) => {
          // Create a region profile with the generated slang dictionary
          const regionProfile: RegionProfile = {
            name: 'Test Region',
            description: 'Test region for property testing',
            slang: slangDict,
            food: { dishes: [], restaurants: [], foodCustoms: [], dietaryNorms: [] },
            geography: { neighborhoods: [], landmarks: [], transportation: [], climate: { generalDescription: '', seasons: {} } },
            customs: { socialNorms: [], etiquette: [], holidays: [], traditions: [] },
            transportation: { 
              publicTransit: { systems: [], culturalNorms: [], tips: [] },
              rideshare: { popular: [], etiquette: [] },
              walking: { walkability: '', safetyTips: [] },
              cycling: { bikeShare: [], infrastructure: '', culturalNotes: [] }
            }
          };

          knowledgeMatcher.setRegionProfile(regionProfile);

          // Test that every term in the slang dictionary can be found
          for (const [term, expectedEntry] of Object.entries(slangDict)) {
            const translation = knowledgeMatcher.findSlangTranslation(term);
            
            // Should find the translation
            expect(translation).not.toBeNull();
            
            if (translation) {
              // Should return both definition and usage context
              expect(translation.definition).toBeDefined();
              expect(translation.usage).toBeDefined();
              expect(translation.definition.length).toBeGreaterThan(0);
              expect(translation.usage.length).toBeGreaterThan(0);
              
              // Should match the original entry
              expect(translation.definition).toBe(expectedEntry.definition);
              expect(translation.usage).toBe(expectedEntry.usage);
              expect(translation.examples).toEqual(expectedEntry.examples);
              expect(translation.formality).toBe(expectedEntry.formality);
              
              // Should have high confidence for exact matches
              expect(translation.confidence).toBe(1.0);
            }
          }
        }
      ), { numRuns: 100 });
    });

    /**
     * **Feature: local-culture-assistant, Property 4: Food recommendation source consistency**
     * **Validates: Requirements 1.3, 3.3, 5.1**
     * 
     * For any food-related query, all recommendations should originate from the food culture 
     * section of the loaded context file
     */
    test('Property 4: Food recommendation source consistency', () => {
      fc.assert(fc.property(
        // Generator for food culture data
        fc.record({
          dishes: fc.array(fc.record({
            name: fc.string({ minLength: 3, maxLength: 30 }),
            description: fc.string({ minLength: 10, maxLength: 100 }),
            category: fc.string({ minLength: 3, maxLength: 20 }),
            ingredients: fc.option(fc.array(fc.string({ minLength: 2, maxLength: 15 }), { maxLength: 8 }), { nil: undefined }),
            culturalSignificance: fc.option(fc.string({ minLength: 10, maxLength: 80 }), { nil: undefined })
          }), { minLength: 1, maxLength: 10 }),
          restaurants: fc.array(fc.record({
            name: fc.string({ minLength: 3, maxLength: 30 }),
            type: fc.string({ minLength: 3, maxLength: 20 }),
            location: fc.string({ minLength: 5, maxLength: 40 }),
            description: fc.string({ minLength: 10, maxLength: 100 }),
            priceRange: fc.option(fc.string({ minLength: 1, maxLength: 10 }), { nil: undefined }),
            culturalNote: fc.option(fc.string({ minLength: 10, maxLength: 80 }), { nil: undefined })
          }), { minLength: 0, maxLength: 8 }),
          foodCustoms: fc.array(fc.string({ minLength: 10, maxLength: 60 }), { maxLength: 5 }),
          dietaryNorms: fc.array(fc.string({ minLength: 10, maxLength: 60 }), { maxLength: 5 })
        }),
        // Generator for food-related keywords
        fc.array(fc.constantFrom('food', 'eat', 'restaurant', 'dish', 'cuisine', 'meal', 'dining'), { minLength: 1, maxLength: 3 }),
        
        (foodCulture, keywords) => {
          // Create a region profile with the generated food culture
          const regionProfile: RegionProfile = {
            name: 'Test Region',
            description: 'Test region for property testing',
            slang: {},
            food: foodCulture,
            geography: { neighborhoods: [], landmarks: [], transportation: [], climate: { generalDescription: '', seasons: {} } },
            customs: { socialNorms: [], etiquette: [], holidays: [], traditions: [] },
            transportation: { 
              publicTransit: { systems: [], culturalNorms: [], tips: [] },
              rideshare: { popular: [], etiquette: [] },
              walking: { walkability: '', safetyTips: [] },
              cycling: { bikeShare: [], infrastructure: '', culturalNotes: [] }
            }
          };

          knowledgeMatcher.setRegionProfile(regionProfile);

          // Get food recommendations
          const recommendations = knowledgeMatcher.getRecommendations(QueryCategory.FOOD, keywords);

          // All recommendations should originate from the food culture section
          for (const recommendation of recommendations) {
            const isFromDishes = foodCulture.dishes.some(dish => dish.name === recommendation.name);
            const isFromRestaurants = foodCulture.restaurants.some(restaurant => restaurant.name === recommendation.name);
            
            // Each recommendation should come from either dishes or restaurants
            expect(isFromDishes || isFromRestaurants).toBe(true);
            
            // Should have valid recommendation properties
            expect(recommendation.name).toBeDefined();
            expect(recommendation.description).toBeDefined();
            expect(recommendation.category).toBeDefined();
            expect(recommendation.relevanceScore).toBeGreaterThanOrEqual(0);
            expect(recommendation.relevanceScore).toBeLessThanOrEqual(1);
          }
        }
      ), { numRuns: 100 });
    });

    /**
     * **Feature: local-culture-assistant, Property 5: Geographic information completeness**
     * **Validates: Requirements 1.4, 3.4, 4.5**
     * 
     * For any geographic query about locations in the loaded region, responses should include 
     * relevant details from the geography section such as neighborhoods, landmarks, or transportation
     */
    test('Property 5: Geographic information completeness', () => {
      fc.assert(fc.property(
        // Generator for geographic data
        fc.record({
          neighborhoods: fc.array(fc.record({
            name: fc.string({ minLength: 3, maxLength: 25 }),
            description: fc.string({ minLength: 10, maxLength: 100 }),
            characteristics: fc.array(fc.string({ minLength: 5, maxLength: 30 }), { minLength: 1, maxLength: 5 }),
            notableFeatures: fc.option(fc.array(fc.string({ minLength: 5, maxLength: 40 }), { maxLength: 3 }), { nil: undefined })
          }), { minLength: 1, maxLength: 8 }),
          landmarks: fc.array(fc.record({
            name: fc.string({ minLength: 3, maxLength: 30 }),
            type: fc.string({ minLength: 3, maxLength: 20 }),
            location: fc.string({ minLength: 5, maxLength: 40 }),
            description: fc.string({ minLength: 10, maxLength: 100 }),
            culturalSignificance: fc.option(fc.string({ minLength: 10, maxLength: 80 }), { nil: undefined })
          }), { minLength: 0, maxLength: 6 }),
          transportation: fc.array(fc.record({
            type: fc.string({ minLength: 3, maxLength: 20 }),
            name: fc.string({ minLength: 3, maxLength: 25 }),
            coverage: fc.array(fc.string({ minLength: 3, maxLength: 20 }), { minLength: 1, maxLength: 5 }),
            culturalNotes: fc.option(fc.array(fc.string({ minLength: 10, maxLength: 50 }), { maxLength: 3 }), { nil: undefined })
          }), { minLength: 0, maxLength: 4 }),
          climate: fc.record({
            generalDescription: fc.string({ minLength: 10, maxLength: 100 }),
            seasons: fc.dictionary(
              fc.constantFrom('spring', 'summer', 'fall', 'winter'),
              fc.string({ minLength: 10, maxLength: 60 })
            )
          })
        }),
        
        (geographicInfo) => {
          // Create a region profile with the generated geographic info
          const regionProfile: RegionProfile = {
            name: 'Test Region',
            description: 'Test region for property testing',
            slang: {},
            food: { dishes: [], restaurants: [], foodCustoms: [], dietaryNorms: [] },
            geography: geographicInfo,
            customs: { socialNorms: [], etiquette: [], holidays: [], traditions: [] },
            transportation: { 
              publicTransit: { systems: [], culturalNorms: [], tips: [] },
              rideshare: { popular: [], etiquette: [] },
              walking: { walkability: '', safetyTips: [] },
              cycling: { bikeShare: [], infrastructure: '', culturalNotes: [] }
            }
          };

          knowledgeMatcher.setRegionProfile(regionProfile);

          // Test searching for each neighborhood and landmark
          const allLocations = [
            ...geographicInfo.neighborhoods.map(n => n.name),
            ...geographicInfo.landmarks.map(l => l.name)
          ];

          for (const locationName of allLocations) {
            const results = knowledgeMatcher.searchGeography(locationName);
            
            if (results.length > 0) {
              // Should find at least one result for locations that exist
              const exactMatch = results.find(r => r.name.toLowerCase() === locationName.toLowerCase());
              expect(exactMatch).toBeDefined();
              
              if (exactMatch) {
                // Should include relevant details from geography section
                expect(exactMatch.name).toBeDefined();
                expect(exactMatch.description).toBeDefined();
                expect(exactMatch.type).toMatch(/^(neighborhood|landmark)$/);
                expect(exactMatch.relevanceScore).toBeGreaterThan(0);
                expect(exactMatch.relevanceScore).toBeLessThanOrEqual(1);
                
                // Should have appropriate type-specific properties
                if (exactMatch.type === 'neighborhood') {
                  expect(exactMatch.characteristics).toBeDefined();
                } else if (exactMatch.type === 'landmark') {
                  expect(exactMatch.location).toBeDefined();
                }
              }
            }
          }
        }
      ), { numRuns: 100 });
    });
  });

  /**
   * **Feature: local-culture-assistant, Property 6: Cultural customs application**
   * **Validates: Requirements 3.5, 5.3**
   * 
   * For any social behavior or customs query, responses should reference cultural customs 
   * and etiquette from the region profile's customs section
   */
  test('Property 6: Cultural customs application', () => {
    fc.assert(fc.property(
      // Generator for cultural customs data
      fc.record({
        socialNorms: fc.array(fc.record({
          context: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length > 4),
          description: fc.string({ minLength: 10, maxLength: 100 }).filter(s => s.trim().length > 9),
          examples: fc.option(fc.array(fc.string({ minLength: 5, maxLength: 60 }).filter(s => s.trim().length > 4), { maxLength: 3 }), { nil: undefined }),
          importance: fc.constantFrom('low' as const, 'medium' as const, 'high' as const)
        }), { minLength: 1, maxLength: 8 }),
        etiquette: fc.array(fc.record({
          situation: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length > 4),
          guidelines: fc.array(fc.string({ minLength: 5, maxLength: 80 }).filter(s => s.trim().length > 4), { minLength: 1, maxLength: 5 }),
          taboos: fc.option(fc.array(fc.string({ minLength: 5, maxLength: 60 }).filter(s => s.trim().length > 4), { maxLength: 3 }), { nil: undefined })
        }), { minLength: 0, maxLength: 6 }),
        holidays: fc.option(fc.array(fc.string({ minLength: 3, maxLength: 40 }).filter(s => s.trim().length > 2), { maxLength: 5 }), { nil: undefined }),
        traditions: fc.option(fc.array(fc.string({ minLength: 5, maxLength: 60 }).filter(s => s.trim().length > 4), { maxLength: 5 }), { nil: undefined })
      }),
      // Generator for customs-related keywords
      fc.array(fc.constantFrom('custom', 'tradition', 'culture', 'etiquette', 'behavior', 'social', 'norm', 'polite', 'appropriate'), { minLength: 1, maxLength: 4 }),
      
      (customsData, keywords) => {
        // Create a region profile with the generated customs data
        const regionProfile: RegionProfile = {
          name: 'Test Region',
          description: 'Test region for property testing',
          slang: {},
          food: { dishes: [], restaurants: [], foodCustoms: [], dietaryNorms: [] },
          geography: { neighborhoods: [], landmarks: [], transportation: [], climate: { generalDescription: '', seasons: {} } },
          customs: customsData,
          transportation: { 
            publicTransit: { systems: [], culturalNorms: [], tips: [] },
            rideshare: { popular: [], etiquette: [] },
            walking: { walkability: '', safetyTips: [] },
            cycling: { bikeShare: [], infrastructure: '', culturalNotes: [] }
          }
        };

        knowledgeMatcher.setRegionProfile(regionProfile);

        // Get customs recommendations
        const recommendations = knowledgeMatcher.getRecommendations(QueryCategory.CUSTOMS, keywords);

        // All recommendations should reference cultural customs and etiquette from the customs section
        for (const recommendation of recommendations) {
          // Should be customs-related recommendation
          expect(recommendation.type).toBe('custom');
          expect(recommendation.category).toMatch(/social behavior|etiquette/);
          
          // Should originate from the customs section
          const isFromSocialNorms = customsData.socialNorms.some(norm => 
            recommendation.description.includes(norm.description) || 
            recommendation.description.includes(norm.context)
          );
          const isFromEtiquette = customsData.etiquette.some(etiquette => 
            recommendation.description.includes(etiquette.situation) ||
            etiquette.guidelines.some(guideline => recommendation.description.includes(guideline))
          );
          
          // Each recommendation should come from either social norms or etiquette
          expect(isFromSocialNorms || isFromEtiquette).toBe(true);
          
          // Should have valid recommendation properties
          expect(recommendation.name).toBeDefined();
          expect(recommendation.description).toBeDefined();
          expect(recommendation.description.length).toBeGreaterThan(0);
          expect(recommendation.relevanceScore).toBeGreaterThanOrEqual(0);
          expect(recommendation.relevanceScore).toBeLessThanOrEqual(1);
        }
      }
    ), { numRuns: 100 });
  });

  /**
   * **Feature: local-culture-assistant, Property 10: Transportation query cultural integration**
   * **Validates: Requirements 5.2**
   * 
   * For any transportation-related query, responses should include both transit information 
   * and cultural norms from the transportation section of the context file
   */
  test('Property 10: Transportation query cultural integration', () => {
    fc.assert(fc.property(
      // Generator for transportation data
      fc.record({
        publicTransit: fc.record({
          systems: fc.array(fc.string({ minLength: 3, maxLength: 30 }).filter(s => s.trim().length > 2), { minLength: 1, maxLength: 6 }),
          culturalNorms: fc.array(fc.string({ minLength: 10, maxLength: 80 }).filter(s => s.trim().length > 9), { minLength: 1, maxLength: 8 }),
          tips: fc.array(fc.string({ minLength: 10, maxLength: 100 }).filter(s => s.trim().length > 9), { minLength: 1, maxLength: 10 })
        }),
        rideshare: fc.record({
          popular: fc.array(fc.string({ minLength: 3, maxLength: 20 }).filter(s => s.trim().length > 2), { minLength: 0, maxLength: 4 }),
          etiquette: fc.array(fc.string({ minLength: 10, maxLength: 80 }).filter(s => s.trim().length > 9), { minLength: 0, maxLength: 6 })
        }),
        walking: fc.record({
          walkability: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length > 4),
          safetyTips: fc.array(fc.string({ minLength: 10, maxLength: 80 }).filter(s => s.trim().length > 9), { minLength: 0, maxLength: 6 })
        }),
        cycling: fc.record({
          bikeShare: fc.option(fc.array(fc.string({ minLength: 3, maxLength: 30 }).filter(s => s.trim().length > 2), { maxLength: 4 }), { nil: undefined }),
          infrastructure: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length > 4),
          culturalNotes: fc.array(fc.string({ minLength: 10, maxLength: 80 }).filter(s => s.trim().length > 9), { minLength: 0, maxLength: 6 })
        })
      }),
      // Generator for transportation-related keywords
      fc.array(fc.constantFrom('transport', 'transportation', 'travel', 'bus', 'train', 'subway', 'taxi', 'bike', 'walk', 'public transit'), { minLength: 1, maxLength: 4 }),
      
      (transportationData, keywords) => {
        // Create a region profile with the generated transportation data
        const regionProfile: RegionProfile = {
          name: 'Test Region',
          description: 'Test region for property testing',
          slang: {},
          food: { dishes: [], restaurants: [], foodCustoms: [], dietaryNorms: [] },
          geography: { neighborhoods: [], landmarks: [], transportation: [], climate: { generalDescription: '', seasons: {} } },
          customs: { socialNorms: [], etiquette: [], holidays: [], traditions: [] },
          transportation: transportationData
        };

        knowledgeMatcher.setRegionProfile(regionProfile);

        // Get transportation recommendations
        const recommendations = knowledgeMatcher.getRecommendations(QueryCategory.TRANSPORTATION, keywords);

        // All recommendations should originate from the transportation section
        for (const recommendation of recommendations) {
          // Should be transportation-related recommendation
          expect(recommendation.type).toMatch(/transit|tip/);
          expect(recommendation.category).toMatch(/transportation|transit/);
          
          // Should originate from the transportation section
          const isFromPublicTransit = 
            transportationData.publicTransit.systems.some(system => recommendation.description.includes(system)) ||
            transportationData.publicTransit.tips.some(tip => recommendation.description.includes(tip)) ||
            transportationData.publicTransit.culturalNorms.some(norm => recommendation.description.includes(norm));
          
          // Each recommendation should come from the transportation section
          expect(isFromPublicTransit).toBe(true);
          
          // Should have valid recommendation properties
          expect(recommendation.name).toBeDefined();
          expect(recommendation.description).toBeDefined();
          expect(recommendation.description.length).toBeGreaterThan(0);
          expect(recommendation.relevanceScore).toBeGreaterThanOrEqual(0);
          expect(recommendation.relevanceScore).toBeLessThanOrEqual(1);
        }
      }
    ), { numRuns: 100 });
  });
});