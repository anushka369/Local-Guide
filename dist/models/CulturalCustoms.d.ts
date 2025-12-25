export interface SocialNorm {
    context: string;
    description: string;
    examples?: string[];
    importance: 'low' | 'medium' | 'high';
}
export interface Etiquette {
    situation: string;
    guidelines: string[];
    taboos?: string[];
}
export interface CulturalCustoms {
    socialNorms: SocialNorm[];
    etiquette: Etiquette[];
    holidays?: string[];
    traditions?: string[];
}
//# sourceMappingURL=CulturalCustoms.d.ts.map