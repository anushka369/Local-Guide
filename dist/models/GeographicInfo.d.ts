export interface Neighborhood {
    name: string;
    description: string;
    characteristics: string[];
    notableFeatures?: string[];
}
export interface Landmark {
    name: string;
    type: string;
    location: string;
    description: string;
    culturalSignificance?: string;
}
export interface TransportOption {
    type: string;
    name: string;
    coverage: string[];
    culturalNotes?: string[];
}
export interface ClimateInfo {
    generalDescription: string;
    seasons: {
        [season: string]: string;
    };
    clothingTips?: string[];
}
export interface GeographicInfo {
    neighborhoods: Neighborhood[];
    landmarks: Landmark[];
    transportation: TransportOption[];
    climate: ClimateInfo;
}
//# sourceMappingURL=GeographicInfo.d.ts.map