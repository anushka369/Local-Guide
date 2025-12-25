# Local Culture Assistant - Usage Scenarios

This document provides comprehensive examples of how to use the Local Culture Assistant in various scenarios, from basic queries to advanced configuration.

## Basic Usage Scenarios

### Scenario 1: Tourist Planning a Trip

**Context**: Sarah is planning a trip to San Francisco and wants to understand local culture.

**Workflow**:
1. Start the application: `npm start`
2. Select "San Francisco Bay Area" from the region list
3. Ask cultural questions:

```
> What does "hella" mean?
💡 "Hella" means very or extremely in Bay Area slang. It's used casually, like "That's hella cool!"

> Where should I eat?
💡 Here are some great local food spots:
• Mission-style burritos at La Taqueria
• Sourdough bread at Boudin Bakery
• Dim sum in Chinatown
🌍 Food trucks are popular and respected here - don't miss the variety!

> Tell me about Mission District
💡 Mission District is known for its vibrant Latino culture, street art, and food scene...
```

### Scenario 2: New Resident Learning Local Customs

**Context**: Alex just moved to Tokyo and needs to understand social norms.

**Workflow**:
1. Load Tokyo context: Select "Tokyo, Japan"
2. Ask about customs and etiquette:

```
> What's appropriate business attire?
💡 Business culture in Tokyo requires formal dress - dark suits for men, conservative attire for women...

> How do I greet people?
💡 Bowing is the standard greeting. The depth indicates respect level...

> Is tipping expected?
💡 No tipping in Japan - it's considered rude and unnecessary. Service charges are included...
```

### Scenario 3: Language Learning and Slang

**Context**: Maria is learning English and wants to understand American slang.

**Workflow**:
1. Select appropriate regional context
2. Focus on slang translation queries:

```
> "What's up" meaning
💡 "What's up" is a casual greeting meaning "How are you?" or "What's happening?"

> What does "sick" mean in slang?
💡 In modern slang, "sick" often means "awesome" or "cool" - the opposite of its literal meaning!
```

## Advanced Usage Scenarios

### Scenario 4: Developer Integration

**Context**: Building a travel app that needs cultural information.

**Code Example**:
```typescript
import { LocalCultureAssistant } from 'local-culture-assistant';

const assistant = new LocalCultureAssistant({
  contextDirectory: './travel-contexts',
  logLevel: 'info',
  cacheEnabled: true,
  maxRecommendations: 10
});

// Load region
await assistant.loadRegion('./contexts/paris-france.md');

// Process queries programmatically
const result = await assistant.processQuery('Best local food?');
console.log(`Response: ${result.response}`);
console.log(`Confidence: ${result.confidence}`);
console.log(`Processing time: ${result.processingTime}ms`);

// Get status
const status = assistant.getStatus();
console.log(`Loaded region: ${status.currentRegion}`);
console.log(`Total queries processed: ${status.totalQueries}`);
```

### Scenario 5: Custom Configuration for Different Environments

**Development Configuration** (`config/development.json`):
```json
{
  "logLevel": "debug",
  "verboseResponses": true,
  "maxRecommendations": 10,
  "logToFile": true,
  "cacheEnabled": true
}
```

**Production Configuration** (`config/production.json`):
```json
{
  "logLevel": "warn",
  "verboseResponses": false,
  "maxRecommendations": 5,
  "logToFile": true,
  "cacheEnabled": true,
  "maxCacheSize": 200
}
```

**Usage**:
```bash
# Development
npm start -- --config ./config/development.json

# Production
npm start -- --config ./config/production.json

# Override specific settings
npm start -- --log-level debug --contexts ./custom-contexts
```

### Scenario 6: Content Creator Building Context Files

**Context**: Local expert creating a context file for their city.

**Process**:
1. Use the template: `examples/context-examples/template.md`
2. Fill in local knowledge:

```markdown
---
region: "Austin, Texas"
description: "Keep Austin Weird - Music capital with unique culture"
country: "United States"
language: "English"
---

# Austin Culture Guide

## Slang
- **y'all**: You all, used for addressing groups (usage: casual, "Y'all come back now!")
- **fixin' to**: About to do something (usage: casual, "I'm fixin' to head out")

## Food Culture
### Local Dishes
- **BBQ Brisket**: Slow-smoked beef brisket, Austin specialty
- **Breakfast Tacos**: Morning staple, available everywhere
```

3. Test with the application:
```bash
npm start -- --contexts ./my-contexts
```

## Troubleshooting Scenarios

### Scenario 7: Handling Missing Context

**Problem**: User asks about information not in the context file.

**Example**:
```
> Tell me about the subway system
💡 I don't have specific information about the subway system in the current region.
💡 Try asking about neighborhoods, landmarks, or general transportation options.
```

**Solution**: Update context file or ask more general questions.

### Scenario 8: Context File Validation Issues

**Problem**: Context file has formatting errors.

**CLI Output**:
```
⚠️  Warning: Context file has validation issues:
   • Missing required section: Food Culture
   • Invalid YAML frontmatter format
   
Continue anyway? (y/n): n
❌ Region loading cancelled.
```

**Solution**: Fix the context file format using the template as reference.

### Scenario 9: Performance Optimization

**Problem**: Slow query processing with large context files.

**Configuration Solution**:
```json
{
  "cacheEnabled": true,
  "maxCacheSize": 500,
  "queryTimeout": 3000,
  "maxQueryLength": 200
}
```

**Monitoring**:
```
> cache
💾 Cache Statistics
==================
📊 Current Size: 45/500
🎯 Hit Rate: 73%
💡 Usage: 9% full
```

## Integration Scenarios

### Scenario 10: Chatbot Integration

**Context**: Integrating with a Discord bot or Slack app.

**Example**:
```typescript
import { LocalCultureAssistant } from 'local-culture-assistant';

class CultureBot {
  private assistant: LocalCultureAssistant;
  
  constructor() {
    this.assistant = new LocalCultureAssistant({
      logLevel: 'info',
      cacheEnabled: true,
      verboseResponses: false
    });
  }
  
  async handleMessage(message: string, region: string) {
    try {
      // Load region if not already loaded
      const status = this.assistant.getStatus();
      if (status.currentRegion !== region) {
        await this.assistant.loadRegion(`./contexts/${region}.md`);
      }
      
      // Process query
      const result = await this.assistant.processQuery(message);
      return {
        text: result.response,
        confidence: result.confidence,
        culturalContext: result.culturalContext
      };
    } catch (error) {
      return {
        text: "Sorry, I couldn't process that cultural query.",
        error: error.message
      };
    }
  }
}
```

### Scenario 11: Web API Service

**Context**: Creating a REST API for cultural information.

**Express.js Example**:
```typescript
import express from 'express';
import { LocalCultureAssistant } from 'local-culture-assistant';

const app = express();
const assistant = new LocalCultureAssistant();

app.post('/api/culture/query', async (req, res) => {
  try {
    const { query, region } = req.body;
    
    // Load region if needed
    const status = assistant.getStatus();
    if (status.currentRegion !== region) {
      await assistant.loadRegion(`./contexts/${region}.md`);
    }
    
    const result = await assistant.processQuery(query);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/culture/regions', (req, res) => {
  const regions = assistant.getAvailableRegions();
  res.json({ regions });
});

app.listen(3000, () => {
  console.log('Culture API running on port 3000');
});
```

## Best Practices

### For End Users
1. **Be Specific**: Ask detailed questions for better results
2. **Use Quotes**: Put slang terms in quotes for better recognition
3. **Try Variations**: Rephrase questions if you don't get good results
4. **Explore Commands**: Use `help`, `status`, and `cache` commands

### For Developers
1. **Handle Errors**: Always wrap API calls in try-catch blocks
2. **Cache Results**: Enable caching for better performance
3. **Monitor Performance**: Check processing times and cache hit rates
4. **Validate Input**: Check query length and content before processing

### For Content Creators
1. **Follow Template**: Use the provided template for consistency
2. **Be Comprehensive**: Include all major cultural aspects
3. **Stay Current**: Update context files regularly
4. **Test Thoroughly**: Verify context files work with the application
5. **Be Respectful**: Present cultural information objectively

## Performance Benchmarks

### Typical Performance Metrics
- **Cold Start**: 50-100ms (first query after loading region)
- **Cached Query**: 5-15ms
- **Complex Query**: 100-300ms
- **Memory Usage**: 20-50MB for typical context files
- **Cache Hit Rate**: 60-80% for typical usage patterns

### Optimization Tips
1. Enable caching for repeated queries
2. Use appropriate cache size for your use case
3. Set reasonable query timeouts
4. Monitor cache statistics regularly
5. Consider query preprocessing for complex applications