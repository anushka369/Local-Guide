# Local Culture Assistant - Usage Examples

This directory contains comprehensive examples of how to use the Local Culture Assistant, including sample context files, configuration examples, and usage scenarios.

## Quick Start

1. **Install and run the application:**
   ```bash
   npm install
   npm run build
   npm start
   ```

2. **Select a region from the available context files**

3. **Start asking questions about local culture!**

## Example Queries

### Slang Translation
```
> What does "hella" mean?
> Translate "the city"
> "BART" meaning
```

### Food Recommendations
```
> Where should I eat?
> What local dishes should I try?
> Best food in Mission District
> Vegetarian options
```

### Geographic Information
```
> Tell me about Mission District
> Where is Golden Gate Park?
> Best neighborhoods to visit
> How do I get to Fisherman's Wharf?
```

### Cultural Customs
```
> What should I wear?
> Local etiquette tips
> How do people greet each other?
> Business meeting customs
```

### Transportation
```
> How do I use public transit?
> Is Uber popular here?
> Parking tips
> Best way to get around
```

## Context File Examples

See the `context-examples/` directory for sample context files that demonstrate the proper format and structure.

## Configuration Examples

See the `config-examples/` directory for various configuration setups for different use cases.

## Advanced Usage

### Custom Configuration
```bash
# Run with custom config file
npm start -- --config ./my-config.json

# Run with specific context directory
npm start -- --contexts ./my-contexts

# Run with debug logging
npm start -- --log-level debug
```

### Programmatic Usage
```typescript
import { LocalCultureAssistant } from 'local-culture-assistant';

const assistant = new LocalCultureAssistant({
  contextDirectory: './contexts',
  logLevel: 'info'
});

await assistant.loadRegion('san-francisco-bay-area.md');
const response = await assistant.processQuery('What does hella mean?');
console.log(response);
```

## Troubleshooting

### Common Issues

1. **No regions found**
   - Ensure context files are in the `./contexts` directory
   - Check that files have `.md` extension
   - Verify file permissions

2. **Context file validation errors**
   - Check YAML frontmatter format
   - Ensure required sections are present
   - Validate markdown structure

3. **Query not understood**
   - Try rephrasing your question
   - Be more specific about what you're looking for
   - Use quotes around slang terms

### Debug Mode

Run with debug logging to see detailed processing information:
```bash
npm start -- --log-level debug
```

## Contributing Context Files

To contribute new context files:

1. Follow the format in `context-examples/template.md`
2. Include comprehensive slang, food, geography, and customs sections
3. Test with the application to ensure proper parsing
4. Submit via pull request

## API Reference

For programmatic usage, see the TypeScript definitions and documentation in the `src/` directory.