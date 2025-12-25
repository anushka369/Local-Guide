"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const gray_matter_1 = __importDefault(require("gray-matter"));
class ContextManager {
    /**
     * Load and parse a context file into a RegionProfile with comprehensive error handling
     */
    loadContext(filePath) {
        try {
            if (!filePath || typeof filePath !== 'string') {
                throw new Error('Invalid file path provided');
            }
            if (!fs.existsSync(filePath)) {
                const suggestions = this.getSimilarFiles(filePath);
                const suggestionText = suggestions.length > 0
                    ? ` Did you mean: ${suggestions.join(', ')}?`
                    : ' Please check the file path and ensure the file exists.';
                throw new Error(`Context file not found: ${filePath}.${suggestionText}`);
            }
            let fileContent;
            try {
                fileContent = fs.readFileSync(filePath, 'utf-8');
            }
            catch (readError) {
                if (readError.code === 'EACCES') {
                    throw new Error(`Permission denied reading context file: ${filePath}. Please check file permissions.`);
                }
                else if (readError.code === 'EISDIR') {
                    throw new Error(`Expected a file but found a directory: ${filePath}. Please specify a .md file.`);
                }
                else {
                    throw new Error(`Failed to read context file: ${filePath}. ${readError.message}`);
                }
            }
            if (!fileContent || fileContent.trim() === '') {
                throw new Error(`Context file is empty: ${filePath}. Please add content to the file.`);
            }
            return this.parseContextContent(fileContent, filePath);
        }
        catch (error) {
            // Re-throw with enhanced error message if not already enhanced
            if (!error.message.includes('Context file')) {
                throw new Error(`Error loading context from ${filePath}: ${error.message}`);
            }
            throw error;
        }
    }
    /**
     * Get similar file names for suggestions when file not found
     */
    getSimilarFiles(filePath) {
        try {
            const dir = path.dirname(filePath);
            const basename = path.basename(filePath, '.md').toLowerCase();
            if (!fs.existsSync(dir)) {
                return [];
            }
            const files = fs.readdirSync(dir)
                .filter(file => file.endsWith('.md'))
                .filter(file => {
                const fileBasename = path.basename(file, '.md').toLowerCase();
                return fileBasename.includes(basename) || basename.includes(fileBasename);
            })
                .slice(0, 3); // Limit suggestions
            return files.map(file => path.join(dir, file));
        }
        catch {
            return [];
        }
    }
    /**
     * Parse context content from markdown with frontmatter with enhanced error handling
     */
    parseContextContent(content, filePath) {
        try {
            if (!content || typeof content !== 'string') {
                // Return a minimal valid profile instead of throwing
                return {
                    name: 'Unknown Region',
                    description: '',
                    slang: {},
                    food: { dishes: [], restaurants: [], foodCustoms: [], dietaryNorms: [] },
                    geography: { neighborhoods: [], landmarks: [], transportation: [], climate: { generalDescription: '', seasons: {} } },
                    customs: { socialNorms: [], etiquette: [], holidays: [], traditions: [] },
                    transportation: { publicTransit: { systems: [], culturalNorms: [], tips: [] }, rideshare: { popular: [], etiquette: [] }, walking: { walkability: '', safetyTips: [] }, cycling: { bikeShare: [], infrastructure: '', culturalNotes: [] } }
                };
            }
            const trimmedContent = content.trim();
            if (trimmedContent === '') {
                // Return a minimal valid profile instead of throwing
                return {
                    name: 'Unknown Region',
                    description: '',
                    slang: {},
                    food: { dishes: [], restaurants: [], foodCustoms: [], dietaryNorms: [] },
                    geography: { neighborhoods: [], landmarks: [], transportation: [], climate: { generalDescription: '', seasons: {} } },
                    customs: { socialNorms: [], etiquette: [], holidays: [], traditions: [] },
                    transportation: { publicTransit: { systems: [], culturalNorms: [], tips: [] }, rideshare: { popular: [], etiquette: [] }, walking: { walkability: '', safetyTips: [] }, cycling: { bikeShare: [], infrastructure: '', culturalNotes: [] } }
                };
            }
            let parsed;
            try {
                parsed = (0, gray_matter_1.default)(content);
            }
            catch (matterError) {
                // If YAML parsing fails, try to extract what we can
                console.warn(`Warning: YAML frontmatter parsing failed${filePath ? ` in ${filePath}` : ''}: ${matterError.message}`);
                parsed = {
                    data: {},
                    content: content.replace(/^---[\s\S]*?---\n?/, '') // Remove malformed frontmatter
                };
            }
            const frontmatter = parsed.data || {};
            const markdownContent = parsed.content || '';
            // Extract structured data from markdown sections
            const sections = this.extractSections(markdownContent);
            // Build region profile with fallbacks
            const regionName = this.sanitizeString(frontmatter.region) ||
                this.extractTitleFromContent(markdownContent) ||
                'Unknown Region';
            return {
                name: regionName,
                description: this.sanitizeString(frontmatter.description) || '',
                slang: this.parseSlangSection(sections.slang || ''),
                food: this.parseFoodSection(sections['food culture'] || sections.food || ''),
                geography: this.parseGeographySection(sections.geography || ''),
                customs: this.parseCustomsSection(sections.customs || ''),
                transportation: this.parseTransportationSection(sections.transportation || '')
            };
        }
        catch (error) {
            const contextInfo = filePath ? ` in file ${filePath}` : '';
            throw new Error(`Failed to parse context content${contextInfo}: ${error.message}`);
        }
    }
    /**
     * Sanitize string input to prevent issues
     */
    sanitizeString(input) {
        if (typeof input !== 'string') {
            return '';
        }
        // Don't trim to preserve exact input for round-trip consistency
        return input.substring(0, 500); // Limit length to prevent issues
    }
    /**
     * Extract title from markdown content as fallback
     */
    extractTitleFromContent(content) {
        const titleMatch = content.match(/^#\s+(.+)$/m);
        return titleMatch ? titleMatch[1].trim() : '';
    }
    /**
     * Serialize a RegionProfile back to context file format
     */
    serializeContext(profile) {
        const frontmatter = {
            region: profile.name,
            description: profile.description
        };
        let content = '---\n';
        for (const [key, value] of Object.entries(frontmatter)) {
            // Properly escape quotes and backslashes in YAML values
            const escapedValue = String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
            content += `${key}: "${escapedValue}"\n`;
        }
        content += '---\n\n';
        content += `# ${profile.name} Culture Guide\n\n`;
        // Serialize slang section
        if (Object.keys(profile.slang).length > 0) {
            content += '## Slang\n';
            for (const [term, entry] of Object.entries(profile.slang)) {
                content += `- **${term}**: ${entry.definition} (usage: ${entry.formality}`;
                if (entry.examples.length > 0) {
                    content += `, "${entry.examples[0]}"`;
                }
                content += ')\n';
            }
            content += '\n';
        }
        // Serialize food section
        if (profile.food.dishes.length > 0 || profile.food.restaurants.length > 0 || profile.food.foodCustoms.length > 0) {
            content += '## Food Culture\n';
            if (profile.food.dishes.length > 0) {
                content += '### Local Dishes\n';
                for (const dish of profile.food.dishes) {
                    content += `- ${dish.name}: ${dish.description}\n`;
                }
                content += '\n';
            }
            if (profile.food.foodCustoms.length > 0) {
                content += '### Food Customs\n';
                for (const custom of profile.food.foodCustoms) {
                    content += `- ${custom}\n`;
                }
                content += '\n';
            }
        }
        return content;
    }
    /**
     * Validate a context object against expected schema with detailed error reporting
     */
    validateContext(context) {
        const errors = [];
        const warnings = [];
        // Check if context exists
        if (!context || typeof context !== 'object') {
            return {
                isValid: false,
                errors: ['Context object is null, undefined, or not an object'],
                warnings
            };
        }
        // Validate name
        if (!context.name || typeof context.name !== 'string' || context.name.trim() === '') {
            errors.push('Missing or invalid region name. Please provide a non-empty string for the region name.');
        }
        else if (context.name.length > 100) {
            warnings.push('Region name is very long (>100 characters). Consider shortening it.');
        }
        // Validate slang dictionary
        if (!context.slang) {
            errors.push('Missing slang dictionary. Please provide a slang object, even if empty.');
        }
        else if (typeof context.slang !== 'object' || Array.isArray(context.slang)) {
            errors.push('Invalid slang dictionary format. Expected an object with term-definition pairs.');
        }
        else {
            // Validate slang entries
            let validSlangEntries = 0;
            for (const [term, entry] of Object.entries(context.slang)) {
                if (typeof entry === 'object' && entry !== null && !Array.isArray(entry)) {
                    validSlangEntries++;
                }
            }
            if (validSlangEntries === 0 && Object.keys(context.slang).length > 0) {
                warnings.push('Slang dictionary contains entries but none are properly formatted.');
            }
        }
        // Validate food culture data
        if (!context.food) {
            errors.push('Missing food culture data. Please provide a food object with dishes, restaurants, and customs.');
        }
        else if (typeof context.food !== 'object' || Array.isArray(context.food)) {
            errors.push('Invalid food culture format. Expected an object with dishes, restaurants, and customs arrays.');
        }
        else {
            if (!Array.isArray(context.food.dishes)) {
                warnings.push('Food dishes should be an array. Some food recommendations may not work properly.');
            }
            if (!Array.isArray(context.food.foodCustoms)) {
                warnings.push('Food customs should be an array. Cultural food guidance may be limited.');
            }
        }
        // Validate geography data
        if (!context.geography) {
            errors.push('Missing geography data. Please provide a geography object with neighborhoods, landmarks, and transportation.');
        }
        else if (typeof context.geography !== 'object' || Array.isArray(context.geography)) {
            errors.push('Invalid geography format. Expected an object with location information.');
        }
        // Validate customs data
        if (!context.customs) {
            warnings.push('Missing customs data. Cultural guidance features may be limited.');
        }
        else if (typeof context.customs !== 'object' || Array.isArray(context.customs)) {
            warnings.push('Invalid customs format. Expected an object with cultural norms and etiquette.');
        }
        // Validate transportation data
        if (!context.transportation) {
            warnings.push('Missing transportation data. Transportation guidance may be limited.');
        }
        else if (typeof context.transportation !== 'object' || Array.isArray(context.transportation)) {
            warnings.push('Invalid transportation format. Expected an object with transit information.');
        }
        return {
            isValid: errors.length === 0,
            errors,
            warnings
        };
    }
    /**
     * List available context files in a directory with error handling
     */
    listAvailableRegions(contextDir = './contexts') {
        try {
            if (!contextDir || typeof contextDir !== 'string') {
                console.warn('Invalid context directory path provided');
                return [];
            }
            if (!fs.existsSync(contextDir)) {
                return [];
            }
            const stat = fs.statSync(contextDir);
            if (!stat.isDirectory()) {
                console.warn(`Context path is not a directory: ${contextDir}`);
                return [];
            }
            return fs.readdirSync(contextDir)
                .filter(file => {
                try {
                    return file.endsWith('.md') && fs.statSync(path.join(contextDir, file)).isFile();
                }
                catch {
                    return false; // Skip files that can't be accessed
                }
            })
                .map(file => path.basename(file, '.md'))
                .slice(0, 50); // Limit to prevent excessive results
        }
        catch (error) {
            console.warn(`Error listing regions from ${contextDir}:`, error.message);
            return [];
        }
    }
    /**
     * Get metadata for all available regions with comprehensive error handling
     */
    getAvailableRegionsWithMetadata(contextDir = './contexts') {
        try {
            if (!contextDir || typeof contextDir !== 'string') {
                console.warn('Invalid context directory path provided');
                return [];
            }
            if (!fs.existsSync(contextDir)) {
                return [];
            }
            const stat = fs.statSync(contextDir);
            if (!stat.isDirectory()) {
                console.warn(`Context path is not a directory: ${contextDir}`);
                return [];
            }
            const regions = [];
            let files;
            try {
                files = fs.readdirSync(contextDir).filter(file => file.endsWith('.md'));
            }
            catch (error) {
                console.warn(`Error reading context directory ${contextDir}:`, error.message);
                return [];
            }
            for (const file of files.slice(0, 20)) { // Limit to prevent excessive processing
                try {
                    const filePath = path.join(contextDir, file);
                    // Check if it's actually a file
                    const fileStat = fs.statSync(filePath);
                    if (!fileStat.isFile()) {
                        continue;
                    }
                    // Check file size (skip very large files)
                    if (fileStat.size > 10 * 1024 * 1024) { // 10MB limit
                        console.warn(`Skipping large context file ${file} (${Math.round(fileStat.size / 1024 / 1024)}MB)`);
                        continue;
                    }
                    const fileContent = fs.readFileSync(filePath, 'utf-8');
                    // Basic content validation
                    if (!fileContent || fileContent.trim() === '') {
                        console.warn(`Skipping empty context file ${file}`);
                        continue;
                    }
                    let parsed;
                    try {
                        parsed = (0, gray_matter_1.default)(fileContent);
                    }
                    catch (matterError) {
                        console.warn(`Warning: Could not parse frontmatter in ${file}, using filename as region name`);
                        parsed = { data: {}, content: fileContent };
                    }
                    const regionName = this.sanitizeString(parsed.data.region) ||
                        this.extractTitleFromContent(parsed.content) ||
                        path.basename(file, '.md');
                    const description = this.sanitizeString(parsed.data.description) || 'No description available';
                    regions.push({
                        name: regionName,
                        description: description,
                        filePath: filePath
                    });
                }
                catch (error) {
                    // Log warning but continue processing other files
                    console.warn(`Warning: Could not parse context file ${file}:`, error.message);
                }
            }
            return regions;
        }
        catch (error) {
            console.warn(`Error getting region metadata from ${contextDir}:`, error.message);
            return [];
        }
    }
    extractSections(content) {
        const sections = {};
        const lines = content.split('\n');
        let currentSection = '';
        let currentContent = [];
        for (const line of lines) {
            if (line.startsWith('## ')) {
                if (currentSection) {
                    sections[currentSection.toLowerCase()] = currentContent.join('\n');
                }
                currentSection = line.substring(3).trim();
                currentContent = [];
            }
            else if (currentSection) {
                currentContent.push(line);
            }
        }
        if (currentSection) {
            sections[currentSection.toLowerCase()] = currentContent.join('\n');
        }
        return sections;
    }
    parseSlangSection(content) {
        const slang = {};
        const lines = content.split('\n');
        for (const line of lines) {
            const match = line.match(/^- \*\*(.+?)\*\*: (.+?) \(usage: (.+?)(?:, "(.+?)")?\)$/);
            if (match) {
                const [, term, definition, formality, example] = match;
                slang[term] = {
                    definition,
                    usage: definition,
                    examples: example ? [example] : [],
                    formality: formality
                };
            }
        }
        return slang;
    }
    parseFoodSection(content) {
        const food = {
            dishes: [],
            restaurants: [],
            foodCustoms: [],
            dietaryNorms: []
        };
        const lines = content.split('\n');
        let currentSubsection = '';
        for (const line of lines) {
            if (line.startsWith('### ')) {
                currentSubsection = line.substring(4).trim().toLowerCase();
            }
            else if (line.startsWith('- ') && currentSubsection) {
                const item = line.substring(2); // Don't trim here to preserve whitespace
                if (currentSubsection.includes('dish')) {
                    const colonIndex = item.indexOf(':');
                    if (colonIndex > -1) {
                        food.dishes.push({
                            name: item.substring(0, colonIndex).trim(),
                            description: item.substring(colonIndex + 1).substring(1), // Remove only the first space after colon
                            category: 'local'
                        });
                    }
                }
                else if (currentSubsection.includes('custom')) {
                    const trimmedItem = item.trim();
                    if (trimmedItem.length > 0) { // Only add non-empty customs
                        food.foodCustoms.push(trimmedItem);
                    }
                }
            }
        }
        return food;
    }
    parseGeographySection(content) {
        return {
            neighborhoods: [],
            landmarks: [],
            transportation: [],
            climate: {
                generalDescription: '',
                seasons: {}
            }
        };
    }
    parseCustomsSection(content) {
        const customs = {
            socialNorms: [],
            etiquette: [],
            holidays: [],
            traditions: []
        };
        if (!content.trim()) {
            return customs;
        }
        const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        let currentSubsection = '';
        for (const line of lines) {
            // Check for subsection headers
            if (line.startsWith('###') || line.startsWith('##')) {
                currentSubsection = line.replace(/^#+\s*/, '').toLowerCase();
                continue;
            }
            // Skip empty lines and non-list items
            if (!line.startsWith('-') && !line.startsWith('*')) {
                continue;
            }
            const item = line.replace(/^[-*]\s*/, '').trim();
            if (!item)
                continue;
            // Parse based on current subsection
            if (currentSubsection.includes('social') || currentSubsection.includes('norm')) {
                // Parse social norms - look for context and description patterns
                const parts = item.split(':');
                if (parts.length >= 2) {
                    customs.socialNorms.push({
                        context: parts[0].trim(),
                        description: parts.slice(1).join(':').trim(),
                        importance: 'medium' // Default importance
                    });
                }
                else {
                    customs.socialNorms.push({
                        context: 'General',
                        description: item,
                        importance: 'medium'
                    });
                }
            }
            else if (currentSubsection.includes('etiquette')) {
                // Parse etiquette - look for situation and guidelines patterns
                const parts = item.split(':');
                if (parts.length >= 2) {
                    customs.etiquette.push({
                        situation: parts[0].trim(),
                        guidelines: [parts.slice(1).join(':').trim()]
                    });
                }
                else {
                    customs.etiquette.push({
                        situation: 'General',
                        guidelines: [item]
                    });
                }
            }
            else if (currentSubsection.includes('holiday')) {
                customs.holidays.push(item);
            }
            else if (currentSubsection.includes('tradition')) {
                customs.traditions.push(item);
            }
            else {
                // Default to social norms if no specific subsection
                customs.socialNorms.push({
                    context: 'General',
                    description: item,
                    importance: 'medium'
                });
            }
        }
        return customs;
    }
    parseTransportationSection(content) {
        const transportation = {
            publicTransit: {
                systems: [],
                culturalNorms: [],
                tips: []
            },
            rideshare: {
                popular: [],
                etiquette: []
            },
            walking: {
                walkability: '',
                safetyTips: []
            },
            cycling: {
                bikeShare: [],
                infrastructure: '',
                culturalNotes: []
            }
        };
        if (!content.trim()) {
            return transportation;
        }
        const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        let currentSubsection = '';
        for (const line of lines) {
            // Check for subsection headers
            if (line.startsWith('###') || line.startsWith('##')) {
                currentSubsection = line.replace(/^#+\s*/, '').toLowerCase();
                continue;
            }
            // Skip empty lines and non-list items
            if (!line.startsWith('-') && !line.startsWith('*')) {
                continue;
            }
            const item = line.replace(/^[-*]\s*/, '').trim();
            if (!item)
                continue;
            // Parse based on current subsection
            if (currentSubsection.includes('public') && currentSubsection.includes('transit')) {
                transportation.publicTransit.systems.push(item);
            }
            else if (currentSubsection.includes('cultural') && currentSubsection.includes('norm')) {
                transportation.publicTransit.culturalNorms.push(item);
            }
            else if (currentSubsection.includes('rideshare') || currentSubsection.includes('ride')) {
                transportation.rideshare.popular.push(item);
            }
            else if (currentSubsection.includes('walking')) {
                if (item.toLowerCase().includes('walkable')) {
                    transportation.walking.walkability = item;
                }
                else {
                    transportation.walking.safetyTips.push(item);
                }
            }
            else if (currentSubsection.includes('cycling') || currentSubsection.includes('bike')) {
                if (item.toLowerCase().includes('bike share') || item.toLowerCase().includes('gobike') || item.toLowerCase().includes('bay wheels') || item.toLowerCase().includes('citi bike')) {
                    transportation.cycling.bikeShare.push(item);
                }
                else if (item.toLowerCase().includes('infrastructure') || item.toLowerCase().includes('bike lane')) {
                    transportation.cycling.infrastructure = item;
                }
                else {
                    transportation.cycling.culturalNotes.push(item);
                }
            }
            else {
                // Default to public transit systems if no specific subsection or unrecognized subsection
                transportation.publicTransit.systems.push(item);
            }
        }
        return transportation;
    }
}
exports.ContextManager = ContextManager;
//# sourceMappingURL=ContextManager.js.map