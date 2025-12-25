# Local Culture Assistant

A culturally-aware assistant that provides local recommendations, slang translations, and cultural guidance based on custom context files. Perfect for travelers, new residents, and anyone wanting to understand local culture better.

## Features

- 🌍 **Region-Specific Knowledge**: Load custom context files for different cities/regions
- 🗣️ **Slang Translation**: Understand local slang and expressions
- 🍽️ **Food Recommendations**: Get suggestions for local dishes and restaurants
- 📍 **Geographic Information**: Learn about neighborhoods, landmarks, and transportation
- 🎭 **Cultural Customs**: Understand local etiquette and social norms
- ⚙️ **Configurable**: Customize behavior with comprehensive configuration options
- 📊 **Performance Monitoring**: Built-in logging, caching, and performance metrics
- 🔄 **Hot Reloading**: Context files automatically reload when changed

## Quick Start

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd local-culture-assistant

# Install dependencies
npm install

# Build the application
npm run build

# Start the application
npm start
```

### Basic Usage

1. **Select a Region**: Choose from available context files
2. **Ask Questions**: Type your cultural questions
3. **Get Answers**: Receive culturally-aware responses

```
🌍 Welcome to Local Culture Assistant!
=====================================

📍 Available regions:
  1. San Francisco Bay Area
  2. Tokyo, Japan

Select a region (number or name): 1

✅ Loaded region: San Francisco Bay Area

💬 Ready for your questions!

> What does "hella" mean?
💡 "Hella" means very or extremely in Bay Area slang. It's used casually, like "That's hella cool!"

> Where should I eat?
💡 Here are some great local food spots:
• Mission-style burritos at La Taqueria
• Sourdough bread at Boudin Bakery
🌍 Food trucks are popular and respected here!
```

## Configuration

### Command Line Options

```bash
# Use custom configuration file
npm start -- --config ./config/production.json

# Set custom context directory
npm start -- --contexts ./my-contexts

# Set log level
npm start -- --log-level debug

# Show help
npm start -- --help
```

### Configuration File

Create a JSON configuration file:

```json
{
  "contextDirectory": "./contexts",
  "autoReload": true,
  "maxQueryLength": 500,
  "queryTimeout": 5000,
  "maxRecommendations": 5,
  "logLevel": "info",
  "logToFile": true,
  "cacheEnabled": true,
  "maxCacheSize": 100
}
```

## Context Files

Context files contain cultural information in structured Markdown format:

```markdown
---
region: "Your City Name"
description: "Brief description of the region"
country: "Country Name"
language: "Primary Language"
---

# Your City Culture Guide

## Slang
- **local_term**: Definition (usage: casual, "Example sentence")

## Food Culture
### Local Dishes
- **Dish Name**: Description and cultural significance

## Geography
### Neighborhoods
- **Area Name**: Character and what it's known for

## Cultural Customs
### Social Behavior
- Greeting customs and social norms
```

See `examples/context-examples/` for complete examples.

## CLI Commands

- `help` - Show help information
- `regions` - List available regions
- `switch` - Change to a different region
- `reload` - Reload current region context
- `status` - Show application status and statistics
- `config` - Display current configuration
- `cache` - Show cache statistics
- `quit` - Exit the application

## Programmatic Usage

```typescript
import { LocalCultureAssistant } from 'local-culture-assistant';

const assistant = new LocalCultureAssistant({
  contextDirectory: './contexts',
  logLevel: 'info',
  cacheEnabled: true
});

// Load a region
await assistant.loadRegion('./contexts/san-francisco.md');

// Process queries
const result = await assistant.processQuery('What does hella mean?');
console.log(result.response);
console.log(`Confidence: ${result.confidence}`);

// Get status
const status = assistant.getStatus();
console.log(`Current region: ${status.currentRegion}`);
```

## API Reference

### LocalCultureAssistant

Main class for programmatic usage.

#### Constructor
```typescript
new LocalCultureAssistant(config?: Partial<AppConfig>)
```

#### Methods
- `loadRegion(filePath: string): Promise<void>` - Load a context file
- `processQuery(query: string): Promise<QueryResult>` - Process a cultural query
- `getAvailableRegions(): string[]` - Get list of available regions
- `getStatus(): AssistantStatus` - Get current status
- `updateConfig(updates: Partial<AppConfig>): void` - Update configuration
- `clearCache(): void` - Clear query cache

### QueryResult

Result object from processing a query.

```typescript
interface QueryResult {
  query: string;
  response: string;
  culturalContext?: string;
  confidence: number;
  processingTime: number;
  region: string;
}
```

## Examples

### Tourist Planning
```
> Where should I eat in Mission District?
> What's the local tipping culture?
> How do I use public transportation?
```

### Language Learning
```
> What does "the city" mean locally?
> "BART" meaning
> Common greetings here?
```

### Cultural Understanding
```
> What should I wear to a business meeting?
> Local customs I should know?
> How do people socialize here?
```

## Development

### Project Structure

```
src/
├── cli/              # Command-line interface
├── config/           # Configuration management
├── models/           # Data models and interfaces
├── services/         # Core business logic
├── utils/            # Utility functions
└── LocalCultureAssistant.ts  # Main application class

examples/
├── context-examples/ # Sample context files
├── config-examples/  # Configuration examples
└── usage-scenarios.md # Comprehensive usage guide

contexts/             # Default context files
```

### Building

```bash
# Development build
npm run build

# Development mode with auto-reload
npm run dev

# Run tests
npm test

# Run with debug logging
npm run start:dev
```

### Testing

The project includes comprehensive testing:

- **Unit Tests**: Test individual components
- **Property-Based Tests**: Verify correctness properties
- **Integration Tests**: Test component interactions

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Contributing

### Adding Context Files

1. Use the template in `examples/context-examples/template.md`
2. Fill in comprehensive cultural information
3. Test with the application
4. Submit via pull request

### Development Guidelines

1. Follow TypeScript best practices
2. Add tests for new functionality
3. Update documentation
4. Ensure proper error handling
5. Use the logging system for debugging

## Performance

### Typical Metrics
- Cold start: 50-100ms
- Cached queries: 5-15ms
- Memory usage: 20-50MB
- Cache hit rate: 60-80%

### Optimization
- Enable caching for better performance
- Use appropriate cache sizes
- Monitor performance with built-in metrics
- Set reasonable timeouts

## Troubleshooting

### Common Issues

**No regions found**
- Ensure context files are in the correct directory
- Check file permissions
- Verify `.md` file extension

**Context validation errors**
- Check YAML frontmatter format
- Ensure required sections are present
- Use the template as reference

**Slow performance**
- Enable caching
- Reduce query timeout
- Check context file size

### Debug Mode

Run with debug logging to see detailed information:

```bash
npm start -- --log-level debug
```

## License

MIT License - see LICENSE file for details.

## Support

- Check the `examples/` directory for comprehensive usage examples
- Review `examples/usage-scenarios.md` for detailed scenarios
- Use debug mode for troubleshooting
- Submit issues for bugs or feature requests