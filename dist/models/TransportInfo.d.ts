export interface TransportInfo {
    publicTransit: {
        systems: string[];
        culturalNorms: string[];
        tips: string[];
    };
    rideshare: {
        popular: string[];
        etiquette: string[];
    };
    walking: {
        walkability: string;
        safetyTips: string[];
    };
    cycling: {
        bikeShare?: string[];
        infrastructure: string;
        culturalNotes: string[];
    };
}
//# sourceMappingURL=TransportInfo.d.ts.map