export interface SlangEntry {
    definition: string;
    usage: string;
    examples: string[];
    formality: 'casual' | 'informal' | 'offensive';
}
export interface SlangDictionary {
    [term: string]: SlangEntry;
}
//# sourceMappingURL=SlangDictionary.d.ts.map