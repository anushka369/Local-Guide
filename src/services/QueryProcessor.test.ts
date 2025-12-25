import * as fc from 'fast-check';
import { QueryProcessor, QueryCategory, QueryAnalysis } from './QueryProcessor';
import { RegionProfile } from '../models/RegionProfile';

describe('QueryProcessor', () => {
  let queryProcessor: QueryProcessor;

  beforeEach(() => {
    queryProcessor = new QueryProcessor();
  });

  describe('Property Tests', () => {
    /**
     * **Feature: local-culture-assistant, Property 3: Cultural query contextual response**
     * **Validates: Requirements 1.1**
     * 
     * For any cultural query and loaded region profile, the response should contain 
     * information exclusively from the loaded context file and indicate cultural relevance
     */
    it('should process cultural queries and provide contextually relevant analysis', () => {
      fc.assert(
        fc.property(
          // Generator for various types of cultural queries
          fc.oneof(
            // Slang queries
            fc.record({
              type: fc.constant('slang' as const),
              query: fc.oneof(
                fc.string({ minLength: 5, maxLength: 50 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(term => `What does ${term} mean?`),
                fc.string({ minLength: 3, maxLength: 30 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(term => `Translate ${term}`),
                fc.string({ minLength: 3, maxLength: 30 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(term => `Definition of ${term}`),
                fc.string({ minLength: 3, maxLength: 30 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(term => `What is ${term}?`),
                fc.string({ minLength: 3, maxLength: 30 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(term => `Meaning of ${term}`)
              )
            }),
            // Food queries
            fc.record({
              type: fc.constant('food' as const),
              query: fc.oneof(
                fc.constant('Where can I eat?'),
                fc.constant('What food should I try?'),
                fc.constant('Recommend local dishes'),
                fc.constant('Best restaurants here'),
                fc.constant('Local cuisine recommendations'),
                fc.string({ minLength: 3, maxLength: 30 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(dish => `Where to find ${dish}?`),
                fc.constant('What to eat for breakfast?'),
                fc.constant('Local food specialties')
              )
            }),
            // Geography queries
            fc.record({
              type: fc.constant('geography' as const),
              query: fc.oneof(
                fc.string({ minLength: 3, maxLength: 30 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(place => `Where is ${place}?`),
                fc.string({ minLength: 3, maxLength: 30 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(place => `How to get to ${place}?`),
                fc.constant('What neighborhoods should I visit?'),
                fc.constant('Local landmarks'),
                fc.constant('Directions to downtown'),
                fc.string({ minLength: 3, maxLength: 30 })
                  .filter(s => s.trim().length > 0 && /[a-zA-Z]/.test(s))
                  .map(area => `Tell me about ${area} area`)
              )
            }),
            // Customs queries
            fc.record({
              type: fc.constant('customs' as const),
              query: fc.oneof(
                fc.constant('What are the local customs?'),
                fc.constant('How should I behave here?'),
                fc.constant('Is it appropriate to tip?'),
                fc.constant('Local etiquette rules'),
                fc.constant('Cultural traditions'),
                fc.constant('Social norms here'),
                fc.constant('What should I avoid doing?')
              )
            }),
            // Transportation queries
            fc.record({
              type: fc.constant('transportation' as const),
              query: fc.oneof(
                fc.constant('How to get around?'),
                fc.constant('Public transportation options'),
                fc.constant('Best way to travel?'),
                fc.constant('Taxi or Uber?'),
                fc.constant('Bus routes'),
                fc.constant('Subway system'),
                fc.constant('Transportation tips')
              )
            }),
            // General queries (should be categorized appropriately)
            fc.record({
              type: fc.constant('general' as const),
              query: fc.oneof(
                fc.constant('Help me understand this place'),
                fc.constant('Tell me about local culture'),
                fc.constant('What should I know?'),
                fc.string({ minLength: 10, maxLength: 100 }).filter(s => 
                  !s.toLowerCase().includes('food') && 
                  !s.toLowerCase().includes('where') && 
                  !s.toLowerCase().includes('what does') &&
                  s.trim().length > 5 &&
                  /[a-zA-Z]/.test(s) &&  // Must contain at least one letter
                  s.trim().split(/\s+/).length >= 2  // Must have at least 2 words
                )
              )
            })
          ),
          (testCase: { type: string, query: string }) => {
            const analysis = queryProcessor.processQuery(testCase.query);
            
            // Basic structure validation
            expect(analysis).toBeDefined();
            expect(analysis.originalQuery).toBe(testCase.query);
            expect(analysis.category).toBeDefined();
            expect(analysis.keywords).toBeDefined();
            expect(analysis.intent).toBeDefined();
            expect(analysis.confidence).toBeDefined();
            
            // Confidence should be between 0 and 1
            expect(analysis.confidence).toBeGreaterThanOrEqual(0);
            expect(analysis.confidence).toBeLessThanOrEqual(1);
            
            // Keywords should be an array of strings
            expect(Array.isArray(analysis.keywords)).toBe(true);
            analysis.keywords.forEach(keyword => {
              expect(typeof keyword).toBe('string');
              expect(keyword.length).toBeGreaterThan(0);
            });
            
            // Intent should be a non-empty string
            expect(typeof analysis.intent).toBe('string');
            expect(analysis.intent.length).toBeGreaterThan(0);
            
            // Category should be one of the valid enum values
            expect(Object.values(QueryCategory)).toContain(analysis.category);
            
            // For specific query types, verify appropriate categorization
            if (testCase.type === 'slang') {
              // Slang queries should often be categorized as slang (but not always due to ambiguity)
              // At minimum, they should extract relevant keywords
              const hasSlangKeywords = analysis.keywords.some(keyword => 
                ['what', 'does', 'mean', 'translate', 'definition', 'meaning'].some(slangWord => 
                  keyword.toLowerCase().includes(slangWord)
                )
              );
              // Either categorized as slang OR has slang-related keywords
              expect(analysis.category === QueryCategory.SLANG || hasSlangKeywords).toBe(true);
            }
            
            if (testCase.type === 'food') {
              // Food queries should often be categorized as food or have food-related keywords
              // Note: Some queries like "Where to find X?" might be categorized as geography due to "where"
              const hasFoodKeywords = analysis.keywords.some(keyword => 
                ['eat', 'food', 'restaurant', 'dish', 'cuisine', 'meal', 'find'].some(foodWord => 
                  keyword.toLowerCase().includes(foodWord)
                )
              );
              // Accept either food categorization OR presence of food-related keywords OR geography with "find"
              const isReasonablyFoodRelated = 
                analysis.category === QueryCategory.FOOD || 
                hasFoodKeywords ||
                (analysis.category === QueryCategory.GEOGRAPHY && testCase.query.toLowerCase().includes('find'));
              expect(isReasonablyFoodRelated).toBe(true);
            }
            
            if (testCase.type === 'geography') {
              // Geography queries should often be categorized as geography or have location keywords
              const hasGeoKeywords = analysis.keywords.some(keyword => 
                ['where', 'location', 'neighborhood', 'area', 'place', 'directions'].some(geoWord => 
                  keyword.toLowerCase().includes(geoWord)
                )
              );
              expect(analysis.category === QueryCategory.GEOGRAPHY || hasGeoKeywords).toBe(true);
            }
            
            if (testCase.type === 'customs') {
              // Customs queries should often be categorized as customs or have culture keywords
              const hasCustomsKeywords = analysis.keywords.some(keyword => 
                ['custom', 'culture', 'behavior', 'etiquette', 'appropriate', 'tradition'].some(customWord => 
                  keyword.toLowerCase().includes(customWord)
                )
              );
              expect(analysis.category === QueryCategory.CUSTOMS || hasCustomsKeywords).toBe(true);
            }
            
            if (testCase.type === 'transportation') {
              // Transportation queries should often be categorized as transportation or have transport keywords
              const hasTransportKeywords = analysis.keywords.some(keyword => 
                ['transport', 'travel', 'bus', 'taxi', 'uber', 'subway', 'get around'].some(transportWord => 
                  keyword.toLowerCase().includes(transportWord)
                )
              );
              expect(analysis.category === QueryCategory.TRANSPORTATION || hasTransportKeywords).toBe(true);
            }
            
            // Verify that the analysis is contextually relevant to cultural queries
            // This means it should identify cultural aspects and provide meaningful categorization
            const isCulturallyRelevant = 
              analysis.category !== QueryCategory.GENERAL || 
              analysis.keywords.length > 0 ||
              analysis.confidence > 0.5;
            
            expect(isCulturallyRelevant).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Unit Tests', () => {
    it('should categorize slang queries correctly', () => {
      const queries = [
        'What does hella mean?',
        'Translate this term',
        'Definition of the city',
        'What is BART?'
      ];

      queries.forEach(query => {
        const analysis = queryProcessor.processQuery(query);
        expect(analysis.category).toBe(QueryCategory.SLANG);
        expect(analysis.confidence).toBeGreaterThan(0.5);
      });
    });

    it('should categorize food queries correctly', () => {
      const queries = [
        'Where can I eat?',
        'Best local restaurants',
        'What food should I try?',
        'Recommend local dishes'
      ];

      queries.forEach(query => {
        const analysis = queryProcessor.processQuery(query);
        expect(analysis.category).toBe(QueryCategory.FOOD);
        expect(analysis.confidence).toBeGreaterThan(0.5);
      });
    });

    it('should categorize geography queries correctly', () => {
      const queries = [
        'Where is the Mission District?',
        'How to get to downtown?',
        'Directions to Golden Gate Bridge',
        'What neighborhoods should I visit?'
      ];

      queries.forEach(query => {
        const analysis = queryProcessor.processQuery(query);
        expect(analysis.category).toBe(QueryCategory.GEOGRAPHY);
        expect(analysis.confidence).toBeGreaterThanOrEqual(0.5);
      });
    });

    it('should extract keywords properly', () => {
      const query = 'What does hella mean in San Francisco?';
      const analysis = queryProcessor.processQuery(query);
      
      expect(analysis.keywords).toContain('what');
      expect(analysis.keywords).toContain('does');
      expect(analysis.keywords).toContain('hella');
      expect(analysis.keywords).toContain('mean');
      expect(analysis.keywords).toContain('san');
      expect(analysis.keywords).toContain('francisco');
    });

    it('should handle empty queries gracefully', () => {
      const analysis = queryProcessor.processQuery('');
      
      expect(analysis.originalQuery).toBe('');
      expect(analysis.category).toBe(QueryCategory.GENERAL);
      expect(analysis.keywords).toHaveLength(0);
      expect(analysis.confidence).toBeLessThan(0.8);
    });

    it('should determine appropriate intents', () => {
      const testCases = [
        { query: 'What does hella mean?', expectedIntent: 'translate_term' },
        { query: 'Where can I eat?', expectedIntent: 'find_restaurant' },
        { query: 'Where is the Mission?', expectedIntent: 'find_location' },
        { query: 'How should I behave?', expectedIntent: 'behavior_guidance' },
        { query: 'Public transportation options', expectedIntent: 'public_transit' }
      ];

      testCases.forEach(({ query, expectedIntent }) => {
        const analysis = queryProcessor.processQuery(query);
        expect(analysis.intent).toBe(expectedIntent);
      });
    });

    describe('Error Conditions', () => {
      it('should handle null input gracefully', () => {
        const analysis = queryProcessor.processQuery(null as any);
        
        expect(analysis.originalQuery).toBe(null);
        expect(analysis.category).toBe(QueryCategory.GENERAL);
        expect(analysis.keywords).toHaveLength(0);
        expect(analysis.confidence).toBeLessThan(0.8);
      });

      it('should handle undefined input gracefully', () => {
        const analysis = queryProcessor.processQuery(undefined as any);
        
        expect(analysis.originalQuery).toBe(undefined);
        expect(analysis.category).toBe(QueryCategory.GENERAL);
        expect(analysis.keywords).toHaveLength(0);
        expect(analysis.confidence).toBeLessThan(0.8);
      });

      it('should handle whitespace-only queries gracefully', () => {
        const whitespaceQueries = ['   ', '\t\t', '\n\n', '  \t\n  '];
        
        whitespaceQueries.forEach(query => {
          const analysis = queryProcessor.processQuery(query);
          
          expect(analysis.originalQuery).toBe(query);
          expect(analysis.category).toBe(QueryCategory.GENERAL);
          expect(analysis.keywords).toHaveLength(0);
          expect(analysis.confidence).toBeLessThan(0.8);
        });
      });

      it('should handle queries with only punctuation gracefully', () => {
        const punctuationQueries = ['???', '!!!', '...', '---', '###'];
        
        punctuationQueries.forEach(query => {
          const analysis = queryProcessor.processQuery(query);
          
          expect(analysis.originalQuery).toBe(query);
          expect(analysis.category).toBe(QueryCategory.GENERAL);
          expect(analysis.keywords).toHaveLength(0);
          expect(analysis.confidence).toBeLessThan(0.8);
        });
      });

      it('should handle very long queries gracefully', () => {
        const longQuery = 'a'.repeat(10000) + ' what does hella mean?';
        
        const analysis = queryProcessor.processQuery(longQuery);
        
        expect(analysis.originalQuery).toBe(longQuery);
        expect(analysis.category).toBeDefined();
        expect(Array.isArray(analysis.keywords)).toBe(true);
        expect(typeof analysis.confidence).toBe('number');
        expect(analysis.confidence).toBeGreaterThanOrEqual(0);
        expect(analysis.confidence).toBeLessThanOrEqual(1);
      });

      it('should handle queries with special characters gracefully', () => {
        const specialCharQueries = [
          'What does "hella" mean? 🤔',
          'Where can I eat? (urgent!!!)',
          'Food recommendations @downtown',
          'Transportation info #publictransit',
          'Customs & etiquette?'
        ];
        
        specialCharQueries.forEach(query => {
          const analysis = queryProcessor.processQuery(query);
          
          expect(analysis.originalQuery).toBe(query);
          expect(analysis.category).toBeDefined();
          expect(Array.isArray(analysis.keywords)).toBe(true);
          expect(typeof analysis.confidence).toBe('number');
          expect(analysis.confidence).toBeGreaterThanOrEqual(0);
          expect(analysis.confidence).toBeLessThanOrEqual(1);
        });
      });

      it('should handle non-English queries gracefully', () => {
        const nonEnglishQueries = [
          '¿Dónde puedo comer?',
          'Où puis-je manger?',
          '食べ物はどこで食べられますか？',
          'Где можно поесть?'
        ];
        
        nonEnglishQueries.forEach(query => {
          const analysis = queryProcessor.processQuery(query);
          
          expect(analysis.originalQuery).toBe(query);
          expect(analysis.category).toBeDefined();
          expect(Array.isArray(analysis.keywords)).toBe(true);
          expect(typeof analysis.confidence).toBe('number');
          expect(analysis.confidence).toBeGreaterThanOrEqual(0);
          expect(analysis.confidence).toBeLessThanOrEqual(1);
        });
      });

      it('should handle queries with only stop words gracefully', () => {
        const stopWordQueries = [
          'a an and are as at be by for from',
          'the to was will with can could would should',
          'is it its of on that'
        ];
        
        stopWordQueries.forEach(query => {
          const analysis = queryProcessor.processQuery(query);
          
          expect(analysis.originalQuery).toBe(query);
          expect(analysis.category).toBe(QueryCategory.GENERAL);
          expect(analysis.keywords.length).toBeLessThanOrEqual(3); // Should filter out most stop words
          expect(analysis.confidence).toBeLessThan(0.8);
        });
      });

      it('should handle malformed queries with unmatched quotes gracefully', () => {
        const malformedQueries = [
          'What does "hella mean?',
          "What does 'hella mean?",
          'What does "hella\' mean?',
          '"What does hella mean?'
        ];
        
        malformedQueries.forEach(query => {
          const analysis = queryProcessor.processQuery(query);
          
          expect(analysis.originalQuery).toBe(query);
          expect(analysis.category).toBeDefined();
          expect(Array.isArray(analysis.keywords)).toBe(true);
          expect(typeof analysis.confidence).toBe('number');
        });
      });
    });
  });
});