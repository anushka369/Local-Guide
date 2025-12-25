# Local Culture Assistant Design Document

## Overview

The Local Culture Assistant is a command-line tool that provides culturally-aware recommendations and translations by leveraging custom context files containing region-specific knowledge. The system processes user queries against loaded cultural data to deliver localized responses that understand slang, customs, food culture, and geographic nuances.

The architecture follows a modular design with clear separation between context management, query processing, and response generation, enabling easy extension to new regions and cultural domains.

## Architecture

The system uses a layered architecture:

1. **Context Layer**: Manages loading, parsing, and validation of region-specific context files
2. **Query Processing Layer**: Analyzes user input and determines the appropriate cultural domain
3. **Knowledge Matching Layer**: Matches queries against cultural data using semantic and keyword-based approaches
4. **Response Generation Layer**: Formats culturally-appropriate responses with local context
5. **Interface Layer**: Provides command-line interaction and region selection

```
┌─────────────────┐
│  CLI Interface  │
└─────────────────┘
         │
┌─────────────────┐
│ Query Processor │
└─────────────────┘
         │
┌─────────────────┐
│Knowledge Matcher│
└─────────────────┘
         │
┌─────────────────┐
│ Context Manager │
└─────────────────┘
         │
┌─────────────────┐
│ Context Files   │
└─────────────────┘
```

## Components and Interfaces

### Context Manager
- **Purpose**: Load, parse, and validate context files
- **Key Methods**:
  - `loadContext(filePath: string): RegionProfile`
  - `validateContext(context: any): ValidationResult`
  - `listAvailableRegions(): string[]`
- **Responsibilities**: File I/O, JSON/Markdown parsing, data validation

### Query Processor
- **Purpose**: Analyze user input and categorize query types
- **Key Methods**:
  - `processQuery(input: string): QueryAnalysis`
  - `categorizeQuery(query: string): QueryCategory`
  - `extractKeywords(query: string): string[]`
- **Responsibilities**: Natural language processing, intent classification

### Knowledge Matcher
- **Purpose**: Match queries against cultural knowledge base
- **Key Methods**:
  - `findSlangTranslation(term: string): Translation`
  - `getRecommendations(category: string, preferences?: any): Recommendation[]`
  - `searchGeography(location: string): LocationInfo`
- **Responsibilities**: Semantic matching, relevance scoring

### Response Generator
- **Purpose**: Format culturally-appropriate responses
- **Key Methods**:
  - `formatResponse(matches: any[], queryType: QueryCategory): string`
  - `addCulturalContext(response: string, region: string): string`
- **Responsibilities**: Response formatting, cultural contextualization

## Data Models

### RegionProfile
```typescript
interface RegionProfile {
  name: string;
  description: string;
  slang: SlangDictionary;
  food: FoodCulture;
  geography: GeographicInfo;
  customs: CulturalCustoms;
  transportation: TransportInfo;
}
```

### SlangDictionary
```typescript
interface SlangDictionary {
  [term: string]: {
    definition: string;
    usage: string;
    examples: string[];
    formality: 'casual' | 'informal' | 'offensive';
  }
}
```

### FoodCulture
```typescript
interface FoodCulture {
  dishes: LocalDish[];
  restaurants: Restaurant[];
  foodCustoms: string[];
  dietaryNorms: string[];
}
```

### GeographicInfo
```typescript
interface GeographicInfo {
  neighborhoods: Neighborhood[];
  landmarks: Landmark[];
  transportation: TransportOption[];
  climate: ClimateInfo;
}
```

### Context File Format
Context files use structured Markdown with YAML frontmatter:

```markdown
---
region: "San Francisco Bay Area"
country: "United States"
language: "English"
---

# San Francisco Bay Area Culture Guide

## Slang
- **hella**: very, extremely (usage: casual, "That's hella cool!")
- **the city**: refers specifically to San Francisco
- **BART**: Bay Area Rapid Transit system

## Food Culture
### Local Dishes
- Mission-style burrito: Large flour tortilla with rice, beans, meat
- Sourdough bread: San Francisco specialty with tangy flavor

### Food Customs
- Food trucks are popular and respected
- Farm-to-table dining is highly valued
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

After reviewing the acceptance criteria, several properties can be consolidated to eliminate redundancy while maintaining comprehensive validation coverage.

**Property Reflection:**
- Properties 1.2, 3.2, 4.4, and 5.4 all test slang translation functionality and can be combined into one comprehensive property
- Properties 1.3, 3.3, and 5.1 all test food recommendation functionality and can be consolidated
- Properties 1.4, 3.4, and 4.5 all test geographic query processing and can be combined
- Properties 3.5 and 5.3 both test cultural customs handling and can be merged
- Properties 2.1 and 3.1 both test context file parsing and can be consolidated

**Property 1: Context file parsing round trip**
*For any* valid context file with structured sections, parsing then serializing should preserve all cultural data including slang, food, geography, and customs information
**Validates: Requirements 2.1, 3.1**

**Property 2: Slang translation completeness**
*For any* slang term that exists in the loaded context file, querying for translation should return both the definition and usage context from the slang dictionary
**Validates: Requirements 1.2, 3.2, 4.4, 5.4**

**Property 3: Cultural query contextual response**
*For any* cultural query and loaded region profile, the response should contain information exclusively from the loaded context file and indicate cultural relevance
**Validates: Requirements 1.1**

**Property 4: Food recommendation source consistency**
*For any* food-related query, all recommendations should originate from the food culture section of the loaded context file
**Validates: Requirements 1.3, 3.3, 5.1**

**Property 5: Geographic information completeness**
*For any* geographic query about locations in the loaded region, responses should include relevant details from the geography section such as neighborhoods, landmarks, or transportation
**Validates: Requirements 1.4, 3.4, 4.5**

**Property 6: Cultural customs application**
*For any* social behavior or customs query, responses should reference cultural customs and etiquette from the region profile's customs section
**Validates: Requirements 3.5, 5.3**

**Property 7: Context absence graceful handling**
*For any* query when no relevant context exists in the loaded region profile, the system should indicate the limitation and avoid providing region-specific information
**Validates: Requirements 1.5**

**Property 8: Context file validation error reporting**
*For any* malformed or invalid context file, the validation process should report specific errors identifying the structural problems
**Validates: Requirements 2.3**

**Property 9: Response formatting consistency**
*For any* query type, responses should be properly formatted and organized by category when displaying multiple results
**Validates: Requirements 4.2, 4.3**

**Property 10: Transportation query cultural integration**
*For any* transportation-related query, responses should include both transit information and cultural norms from the transportation section of the context file
**Validates: Requirements 5.2**

## Error Handling

The system implements comprehensive error handling across all layers:

### Context File Errors
- **Invalid Format**: Clear error messages for malformed Markdown or missing required sections
- **Missing Files**: Graceful handling when context files cannot be found
- **Parsing Errors**: Specific line-by-line error reporting for YAML frontmatter issues

### Query Processing Errors
- **Empty Queries**: Prompt user for input when queries are empty or whitespace-only
- **Ambiguous Queries**: Ask clarifying questions to determine user intent
- **Unsupported Languages**: Indicate when queries are in languages not supported by the loaded context

### Runtime Errors
- **Memory Issues**: Handle large context files gracefully with streaming parsing
- **File System Errors**: Provide clear messages for permission or disk space issues
- **Network Timeouts**: Handle any external API calls with appropriate timeouts and retries

## Testing Strategy

The testing approach combines unit testing for specific functionality with property-based testing for universal correctness guarantees.

### Unit Testing Framework
- **Framework**: Jest for JavaScript/TypeScript implementation
- **Coverage**: Focus on specific examples, edge cases, and integration points
- **Test Organization**: Co-located test files using `.test.ts` suffix

### Property-Based Testing Framework
- **Framework**: fast-check for JavaScript/TypeScript
- **Configuration**: Minimum 100 iterations per property test
- **Test Annotation**: Each property test tagged with format: `**Feature: local-culture-assistant, Property {number}: {property_text}**`

### Testing Approach
- **Unit Tests**: Verify specific examples like parsing a known context file format, handling empty queries, startup behavior
- **Property Tests**: Verify universal properties across all valid inputs like context file round-trip consistency, query response relevance
- **Integration Tests**: Test end-to-end workflows like loading context, processing queries, generating responses
- **Error Condition Tests**: Verify proper error handling for malformed inputs, missing files, invalid queries

### Test Data Strategy
- **Smart Generators**: Create generators that produce valid context files with realistic cultural data
- **Edge Case Coverage**: Include generators for boundary conditions like empty sections, maximum field lengths
- **Cultural Diversity**: Generate test data representing various cultural patterns and linguistic structures
- **Realistic Queries**: Generate user queries that reflect actual usage patterns for cultural assistance