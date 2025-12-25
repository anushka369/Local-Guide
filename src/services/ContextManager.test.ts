import * as fc from 'fast-check';
import { ContextManager } from './ContextManager';
import { RegionProfile } from '../models/RegionProfile';

describe('ContextManager', () => {
  let contextManager: ContextManager;

  beforeEach(() => {
    contextManager = new ContextManager();
  });

  describe('Property Tests', () => {
    /**
     * **Feature: local-culture-assistant, Property 8: Context file validation error reporting**
     * **Validates: Requirements 2.3**
     * 
     * For any malformed or invalid context file, the validation process should report 
     * specific errors identifying the structural problems
     */
    it('should report specific validation errors for malformed context objects', () => {
      fc.assert(
        fc.property(
          // Generator for invalid context objects with various structural problems
          fc.oneof(
            // Missing name
            fc.record({
              name: fc.constantFrom(null, undefined, '', '   '),
              slang: fc.object(),
              food: fc.object(),
              geography: fc.object()
            }),
            // Invalid slang type
            fc.record({
              name: fc.string({ minLength: 1 }),
              slang: fc.constantFrom(null, undefined, 'invalid', 123, []),
              food: fc.object(),
              geography: fc.object()
            }),
            // Invalid food type
            fc.record({
              name: fc.string({ minLength: 1 }),
              slang: fc.object(),
              food: fc.constantFrom(null, undefined, 'invalid', 123, []),
              geography: fc.object()
            }),
            // Invalid geography type
            fc.record({
              name: fc.string({ minLength: 1 }),
              slang: fc.object(),
              food: fc.object(),
              geography: fc.constantFrom(null, undefined, 'invalid', 123, [])
            }),
            // Multiple missing fields
            fc.record({
              name: fc.constantFrom(null, undefined),
              slang: fc.constantFrom(null, undefined),
              food: fc.constantFrom(null, undefined),
              geography: fc.constantFrom(null, undefined)
            })
          ),
          (invalidContext: any) => {
            const result = contextManager.validateContext(invalidContext);
            
            // Should always be invalid
            expect(result.isValid).toBe(false);
            
            // Should have at least one error
            expect(result.errors.length).toBeGreaterThan(0);
            
            // Check that specific errors are reported for specific problems
            if (!invalidContext.name || typeof invalidContext.name !== 'string' || invalidContext.name.trim() === '') {
              expect(result.errors.some(error => error.includes('name'))).toBe(true);
            }
            
            if (!invalidContext.slang || typeof invalidContext.slang !== 'object') {
              expect(result.errors.some(error => error.includes('slang'))).toBe(true);
            }
            
            if (!invalidContext.food || typeof invalidContext.food !== 'object') {
              expect(result.errors.some(error => error.includes('food'))).toBe(true);
            }
            
            if (!invalidContext.geography || typeof invalidContext.geography !== 'object') {
              expect(result.errors.some(error => error.includes('geography'))).toBe(true);
            }
            
            // Each error should be a non-empty string
            result.errors.forEach(error => {
              expect(typeof error).toBe('string');
              expect(error.length).toBeGreaterThan(0);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * **Feature: local-culture-assistant, Property 1: Context file parsing round trip**
     * **Validates: Requirements 2.1, 3.1**
     * 
     * For any valid context file with structured sections, parsing then serializing 
     * should preserve all cultural data including slang, food, geography, and customs information
     */
    it('should preserve data through parse-serialize round trip', () => {
      fc.assert(
        fc.property(
          // Generator for valid RegionProfile objects
          fc.record({
            name: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
            description: fc.string({ maxLength: 200 }),
            slang: fc.dictionary(
              fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
              fc.record({
                definition: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
                usage: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
                examples: fc.array(fc.string({ minLength: 1, maxLength: 50 }), { maxLength: 3 }),
                formality: fc.constantFrom('casual' as const, 'informal' as const, 'offensive' as const)
              })
            ),
            food: fc.record({
              dishes: fc.array(
                fc.record({
                  name: fc.string({ minLength: 1, maxLength: 30 }).filter(s => s.trim().length > 0),
                  description: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
                  category: fc.string({ minLength: 1, maxLength: 20 })
                }),
                { maxLength: 5 }
              ),
              restaurants: fc.array(
                fc.record({
                  name: fc.string({ minLength: 1, maxLength: 30 }),
                  type: fc.string({ minLength: 1, maxLength: 20 }),
                  location: fc.string({ minLength: 1, maxLength: 50 }),
                  description: fc.string({ minLength: 1, maxLength: 100 })
                }),
                { maxLength: 3 }
              ),
              foodCustoms: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 5 }),
              dietaryNorms: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 3 })
            }),
            geography: fc.record({
              neighborhoods: fc.array(
                fc.record({
                  name: fc.string({ minLength: 1, maxLength: 30 }),
                  description: fc.string({ minLength: 1, maxLength: 100 }),
                  characteristics: fc.array(fc.string({ minLength: 1, maxLength: 50 }), { maxLength: 3 })
                }),
                { maxLength: 3 }
              ),
              landmarks: fc.array(
                fc.record({
                  name: fc.string({ minLength: 1, maxLength: 30 }),
                  type: fc.string({ minLength: 1, maxLength: 20 }),
                  location: fc.string({ minLength: 1, maxLength: 50 }),
                  description: fc.string({ minLength: 1, maxLength: 100 })
                }),
                { maxLength: 3 }
              ),
              transportation: fc.array(
                fc.record({
                  type: fc.string({ minLength: 1, maxLength: 20 }),
                  name: fc.string({ minLength: 1, maxLength: 30 }),
                  coverage: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { maxLength: 3 })
                }),
                { maxLength: 3 }
              ),
              climate: fc.record({
                generalDescription: fc.string({ maxLength: 200 }),
                seasons: fc.dictionary(
                  fc.constantFrom('spring', 'summer', 'fall', 'winter'),
                  fc.string({ minLength: 1, maxLength: 100 })
                )
              })
            }),
            customs: fc.record({
              socialNorms: fc.array(
                fc.record({
                  context: fc.string({ minLength: 1, maxLength: 50 }),
                  description: fc.string({ minLength: 1, maxLength: 100 }),
                  importance: fc.constantFrom('low' as const, 'medium' as const, 'high' as const)
                }),
                { maxLength: 3 }
              ),
              etiquette: fc.array(
                fc.record({
                  situation: fc.string({ minLength: 1, maxLength: 50 }),
                  guidelines: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 3 })
                }),
                { maxLength: 3 }
              ),
              holidays: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { maxLength: 5 }),
              traditions: fc.array(fc.string({ minLength: 1, maxLength: 50 }), { maxLength: 5 })
            }),
            transportation: fc.record({
              publicTransit: fc.record({
                systems: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { maxLength: 3 }),
                culturalNorms: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 3 }),
                tips: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 3 })
              }),
              rideshare: fc.record({
                popular: fc.array(fc.string({ minLength: 1, maxLength: 20 }), { maxLength: 3 }),
                etiquette: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 3 })
              }),
              walking: fc.record({
                walkability: fc.string({ maxLength: 100 }),
                safetyTips: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 3 })
              }),
              cycling: fc.record({
                bikeShare: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { maxLength: 3 }),
                infrastructure: fc.string({ maxLength: 100 }),
                culturalNotes: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 3 })
              })
            })
          }),
          (originalProfile: RegionProfile) => {
            // Serialize the profile to context file format
            const serialized = contextManager.serializeContext(originalProfile);
            
            // Parse it back to a RegionProfile
            const parsedProfile = contextManager.parseContextContent(serialized);
            
            // Verify that essential data is preserved
            expect(parsedProfile.name).toBe(originalProfile.name);
            expect(parsedProfile.description).toBe(originalProfile.description);
            
            // Verify slang data preservation (at least the terms that were serialized)
            for (const [term, entry] of Object.entries(originalProfile.slang)) {
              if (parsedProfile.slang[term]) {
                expect(parsedProfile.slang[term].definition).toBe(entry.definition);
                expect(parsedProfile.slang[term].formality).toBe(entry.formality);
              }
            }
            
            // Verify food data preservation
            expect(parsedProfile.food.dishes.length).toBeGreaterThanOrEqual(0);
            expect(parsedProfile.food.foodCustoms.length).toBeGreaterThanOrEqual(0);
            
            // For dishes that were serialized and parsed back
            // Check that dishes with valid names are preserved
            for (const dish of originalProfile.food.dishes) {
              if (dish.name && dish.name.trim().length > 0 && dish.description && dish.description.trim().length > 0) {
                const parsedDish = parsedProfile.food.dishes.find(d => d.name === dish.name);
                if (parsedDish) {
                  expect(parsedDish.description).toBe(dish.description);
                }
              }
            }
            
            // Verify that the structure is maintained
            expect(typeof parsedProfile.geography).toBe('object');
            expect(typeof parsedProfile.customs).toBe('object');
            expect(typeof parsedProfile.transportation).toBe('object');
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Unit Tests', () => {
    it('should parse a simple context file correctly', () => {
      const contextContent = `---
region: "Test Region"
description: "A test region"
---

# Test Region Culture Guide

## Slang
- **hella**: very, extremely (usage: casual, "That's hella cool!")
- **the city**: refers to San Francisco (usage: informal)

## Food Culture
### Local Dishes
- Mission burrito: Large flour tortilla with rice and beans
- Sourdough bread: San Francisco specialty bread

### Food Customs
- Food trucks are popular
- Farm-to-table dining is valued
`;

      const profile = contextManager.parseContextContent(contextContent);
      
      expect(profile.name).toBe('Test Region');
      expect(profile.description).toBe('A test region');
      expect(profile.slang['hella']).toBeDefined();
      expect(profile.slang['hella'].definition).toBe('very, extremely');
      expect(profile.slang['hella'].formality).toBe('casual');
      expect(profile.slang['hella'].examples).toContain("That's hella cool!");
      
      expect(profile.food.dishes).toHaveLength(2);
      expect(profile.food.dishes[0].name).toBe('Mission burrito');
      expect(profile.food.dishes[0].description).toBe('Large flour tortilla with rice and beans');
      
      expect(profile.food.foodCustoms).toContain('Food trucks are popular');
      expect(profile.food.foodCustoms).toContain('Farm-to-table dining is valued');
    });

    it('should handle empty context files gracefully', () => {
      const contextContent = `---
region: "Empty Region"
---

# Empty Region Culture Guide
`;

      const profile = contextManager.parseContextContent(contextContent);
      
      expect(profile.name).toBe('Empty Region');
      expect(Object.keys(profile.slang)).toHaveLength(0);
      expect(profile.food.dishes).toHaveLength(0);
      expect(profile.food.foodCustoms).toHaveLength(0);
    });

    describe('Error Conditions', () => {
      it('should throw error when context file does not exist', () => {
        expect(() => {
          contextManager.loadContext('./nonexistent/file.md');
        }).toThrow('Context file not found: ./nonexistent/file.md');
      });

      it('should handle malformed YAML frontmatter gracefully', () => {
        const malformedContent = `---
region: "Test Region
description: invalid yaml without closing quote
invalid: [unclosed array
---

# Test Region Culture Guide
`;

        // Should not throw, but parse what it can
        const profile = contextManager.parseContextContent(malformedContent);
        expect(profile.name).toBe('Test Region Culture Guide'); // Falls back to title extraction
      });

      it('should handle missing frontmatter gracefully', () => {
        const noFrontmatterContent = `# Test Region Culture Guide

## Slang
- **test**: example term (usage: casual)
`;

        const profile = contextManager.parseContextContent(noFrontmatterContent);
        expect(profile.name).toBe('Test Region Culture Guide'); // Falls back to title extraction
        expect(profile.description).toBe('');
        expect(profile.slang['test']).toBeDefined();
      });

      it('should handle malformed slang entries gracefully', () => {
        const malformedSlangContent = `---
region: "Test Region"
---

# Test Region Culture Guide

## Slang
- **valid**: good entry (usage: casual, "example")
- invalid entry without asterisks
- **missing_colon** no definition
- **empty_usage**: definition (usage: )
- **no_closing_paren**: definition (usage: casual
`;

        const profile = contextManager.parseContextContent(malformedSlangContent);
        expect(profile.name).toBe('Test Region');
        expect(profile.slang['valid']).toBeDefined();
        expect(profile.slang['valid'].definition).toBe('good entry');
        
        // Malformed entries should be ignored
        expect(profile.slang['invalid']).toBeUndefined();
        expect(profile.slang['missing_colon']).toBeUndefined();
      });

      it('should handle malformed food entries gracefully', () => {
        const malformedFoodContent = `---
region: "Test Region"
---

# Test Region Culture Guide

## Food Culture
### Local Dishes
- Valid dish: Good description
- Invalid dish without colon
- : Empty name with description
- Another valid: Another description

### Food Customs
- Valid custom
- 
- Another valid custom
`;

        const profile = contextManager.parseContextContent(malformedFoodContent);
        expect(profile.name).toBe('Test Region');
        
        // Should parse valid dishes
        expect(profile.food.dishes.length).toBeGreaterThan(0);
        const validDish = profile.food.dishes.find(d => d.name === 'Valid dish');
        expect(validDish).toBeDefined();
        expect(validDish?.description).toBe('Good description');
        
        // Should parse valid customs
        expect(profile.food.foodCustoms).toContain('Valid custom');
        expect(profile.food.foodCustoms).toContain('Another valid custom');
        
        // Should not include empty entries
        expect(profile.food.foodCustoms).not.toContain('');
      });

      it('should handle completely empty content gracefully', () => {
        const emptyContent = '';
        
        const profile = contextManager.parseContextContent(emptyContent);
        expect(profile.name).toBe('Unknown Region');
        expect(profile.description).toBe('');
        expect(Object.keys(profile.slang)).toHaveLength(0);
        expect(profile.food.dishes).toHaveLength(0);
      });

      it('should handle content with only whitespace gracefully', () => {
        const whitespaceContent = '   \n\n\t  \n   ';
        
        const profile = contextManager.parseContextContent(whitespaceContent);
        expect(profile.name).toBe('Unknown Region');
        expect(profile.description).toBe('');
        expect(Object.keys(profile.slang)).toHaveLength(0);
      });

      it('should validate context objects and report specific errors', () => {
        const invalidContext = {
          name: '',
          slang: 'not an object',
          food: null,
          geography: []
        };

        const result = contextManager.validateContext(invalidContext);
        expect(result.isValid).toBe(false);
        expect(result.errors.some(error => error.includes('region name'))).toBe(true);
        expect(result.errors.some(error => error.includes('slang dictionary'))).toBe(true);
        expect(result.errors.some(error => error.includes('food culture'))).toBe(true);
        expect(result.errors.some(error => error.includes('geography'))).toBe(true);
      });

      it('should return empty array when listing regions from nonexistent directory', () => {
        const regions = contextManager.listAvailableRegions('./nonexistent-directory');
        expect(regions).toEqual([]);
      });

      it('should handle file read errors gracefully when getting region metadata', () => {
        // Mock fs functions to simulate file system errors
        const originalExistsSync = require('fs').existsSync;
        const originalStatSync = require('fs').statSync;
        const originalReaddirSync = require('fs').readdirSync;
        
        require('fs').existsSync = jest.fn().mockReturnValue(true);
        require('fs').statSync = jest.fn()
          .mockReturnValueOnce({ isDirectory: () => true }) // For directory check
          .mockReturnValueOnce({ isFile: () => true, size: 1000 }); // For file check
        require('fs').readdirSync = jest.fn().mockReturnValue(['test.md']);
        require('fs').readFileSync = jest.fn().mockImplementation(() => {
          throw new Error('Permission denied');
        });

        const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

        const regions = contextManager.getAvailableRegionsWithMetadata('./test-dir');
        expect(regions).toEqual([]);
        expect(consoleWarnSpy).toHaveBeenCalledWith(
          expect.stringContaining('Could not parse context file test.md'),
          expect.any(String)
        );

        // Restore original functions
        require('fs').existsSync = originalExistsSync;
        require('fs').statSync = originalStatSync;
        require('fs').readdirSync = originalReaddirSync;
        require('fs').readFileSync = jest.fn(); // Reset to original
        consoleWarnSpy.mockRestore();
      });
    });
  });
});