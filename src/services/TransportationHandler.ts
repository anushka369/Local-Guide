import { RegionProfile } from '../models/RegionProfile';
import { TransportInfo } from '../models/TransportInfo';
import { QueryAnalysis } from './QueryProcessor';

export interface TransportationGuidance {
  type: 'public_transit' | 'rideshare' | 'walking' | 'cycling' | 'general';
  title: string;
  description: string;
  culturalNorms: string[];
  practicalTips: string[];
  etiquette: string[];
  relevanceScore: number;
  category: string;
}

export interface TransportationRecommendation {
  mode: string;
  description: string;
  culturalContext: string;
  tips: string[];
  norms: string[];
  suitability: 'high' | 'medium' | 'low';
  costLevel: 'free' | 'low' | 'medium' | 'high' | 'unknown';
}

/**
 * Specialized handler for transportation queries with cultural norms integration
 * Provides culturally-aware transportation advice and local transit guidance
 */
export class TransportationHandler {
  private regionProfile: RegionProfile | null = null;

  /**
   * Set the active region profile for transportation processing
   */
  setRegionProfile(profile: RegionProfile): void {
    this.regionProfile = profile;
  }

  /**
   * Process transportation-related queries with cultural context
   */
  processTransportationQuery(queryAnalysis: QueryAnalysis): TransportationGuidance[] {
    if (!this.regionProfile || !this.regionProfile.transportation) {
      return [];
    }

    const guidance: TransportationGuidance[] = [];
    const keywords = queryAnalysis.keywords.map(k => k.toLowerCase());
    const query = queryAnalysis.originalQuery.toLowerCase();

    // Process public transit guidance
    guidance.push(...this.processPublicTransitGuidance(keywords, query));

    // Process rideshare guidance
    guidance.push(...this.processRideshareGuidance(keywords, query));

    // Process walking guidance
    guidance.push(...this.processWalkingGuidance(keywords, query));

    // Process cycling guidance
    guidance.push(...this.processCyclingGuidance(keywords, query));

    // Sort by relevance score
    return guidance.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  /**
   * Get transportation recommendations based on query intent
   */
  getTransportationRecommendations(intent: string, keywords: string[] = []): TransportationRecommendation[] {
    if (!this.regionProfile || !this.regionProfile.transportation) {
      return [];
    }

    const recommendations: TransportationRecommendation[] = [];
    const transport = this.regionProfile.transportation;

    // Analyze intent to determine best transportation modes
    const intentKeywords = intent.toLowerCase();

    // Public transit recommendations
    if (this.isRelevantForPublicTransit(intentKeywords, keywords)) {
      recommendations.push({
        mode: 'Public Transit',
        description: `${this.regionProfile.name} has ${transport.publicTransit.systems.join(', ')}`,
        culturalContext: this.formatCulturalNorms(transport.publicTransit.culturalNorms),
        tips: transport.publicTransit.tips,
        norms: transport.publicTransit.culturalNorms,
        suitability: this.assessPublicTransitSuitability(intentKeywords),
        costLevel: 'low'
      });
    }

    // Rideshare recommendations
    if (this.isRelevantForRideshare(intentKeywords, keywords)) {
      recommendations.push({
        mode: 'Rideshare',
        description: `Popular rideshare options: ${transport.rideshare.popular.join(', ')}`,
        culturalContext: `Rideshare etiquette in ${this.regionProfile.name}`,
        tips: transport.rideshare.etiquette,
        norms: transport.rideshare.etiquette,
        suitability: this.assessRideshareSuitability(intentKeywords),
        costLevel: 'medium'
      });
    }

    // Walking recommendations
    if (this.isRelevantForWalking(intentKeywords, keywords)) {
      recommendations.push({
        mode: 'Walking',
        description: transport.walking.walkability,
        culturalContext: `Walking culture in ${this.regionProfile.name}`,
        tips: transport.walking.safetyTips,
        norms: [],
        suitability: this.assessWalkingSuitability(transport.walking.walkability),
        costLevel: 'free'
      });
    }

    // Cycling recommendations
    if (this.isRelevantForCycling(intentKeywords, keywords)) {
      const bikeShareInfo = transport.cycling.bikeShare ? 
        `Bike share available: ${transport.cycling.bikeShare.join(', ')}` : 
        'No bike share systems available';
      
      recommendations.push({
        mode: 'Cycling',
        description: `${transport.cycling.infrastructure}. ${bikeShareInfo}`,
        culturalContext: transport.cycling.culturalNotes.join('. '),
        tips: transport.cycling.culturalNotes,
        norms: transport.cycling.culturalNotes,
        suitability: this.assessCyclingSuitability(transport.cycling.infrastructure),
        costLevel: transport.cycling.bikeShare ? 'low' : 'medium'
      });
    }

    return recommendations.sort((a, b) => {
      const suitabilityOrder = { high: 3, medium: 2, low: 1 };
      return suitabilityOrder[b.suitability] - suitabilityOrder[a.suitability];
    });
  }

  /**
   * Get cultural norms for specific transportation modes
   */
  getTransportationCulturalNorms(mode: string): string[] {
    if (!this.regionProfile || !this.regionProfile.transportation) {
      return [];
    }

    const transport = this.regionProfile.transportation;
    const normalizedMode = mode.toLowerCase();

    if (normalizedMode.includes('public') || normalizedMode.includes('transit') || 
        normalizedMode.includes('bus') || normalizedMode.includes('train')) {
      return transport.publicTransit.culturalNorms;
    }

    if (normalizedMode.includes('rideshare') || normalizedMode.includes('uber') || 
        normalizedMode.includes('lyft') || normalizedMode.includes('taxi')) {
      return transport.rideshare.etiquette;
    }

    if (normalizedMode.includes('walk') || normalizedMode.includes('pedestrian')) {
      return transport.walking.safetyTips;
    }

    if (normalizedMode.includes('bike') || normalizedMode.includes('cycling')) {
      return transport.cycling.culturalNotes;
    }

    return [];
  }

  /**
   * Process public transit guidance
   */
  private processPublicTransitGuidance(keywords: string[], query: string): TransportationGuidance[] {
    const guidance: TransportationGuidance[] = [];
    const publicTransit = this.regionProfile!.transportation.publicTransit;

    const relevanceScore = this.calculateTransportRelevance(keywords, query, [
      'public', 'transit', 'bus', 'train', 'subway', 'metro', ...publicTransit.systems
    ]);

    if (relevanceScore > 0.2) {
      guidance.push({
        type: 'public_transit',
        title: 'Public Transportation',
        description: `${this.regionProfile!.name} public transit includes: ${publicTransit.systems.join(', ')}`,
        culturalNorms: publicTransit.culturalNorms,
        practicalTips: publicTransit.tips,
        etiquette: publicTransit.culturalNorms,
        relevanceScore,
        category: 'public transportation'
      });
    }

    return guidance;
  }

  /**
   * Process rideshare guidance
   */
  private processRideshareGuidance(keywords: string[], query: string): TransportationGuidance[] {
    const guidance: TransportationGuidance[] = [];
    const rideshare = this.regionProfile!.transportation.rideshare;

    const relevanceScore = this.calculateTransportRelevance(keywords, query, [
      'rideshare', 'uber', 'lyft', 'taxi', 'ride', ...rideshare.popular
    ]);

    if (relevanceScore > 0.2) {
      guidance.push({
        type: 'rideshare',
        title: 'Rideshare Services',
        description: `Popular rideshare options in ${this.regionProfile!.name}: ${rideshare.popular.join(', ')}`,
        culturalNorms: rideshare.etiquette,
        practicalTips: rideshare.etiquette,
        etiquette: rideshare.etiquette,
        relevanceScore,
        category: 'rideshare'
      });
    }

    return guidance;
  }

  /**
   * Process walking guidance
   */
  private processWalkingGuidance(keywords: string[], query: string): TransportationGuidance[] {
    const guidance: TransportationGuidance[] = [];
    const walking = this.regionProfile!.transportation.walking;

    const relevanceScore = this.calculateTransportRelevance(keywords, query, [
      'walk', 'walking', 'pedestrian', 'foot', 'walkable'
    ]);

    if (relevanceScore > 0.2) {
      guidance.push({
        type: 'walking',
        title: 'Walking',
        description: walking.walkability,
        culturalNorms: [],
        practicalTips: walking.safetyTips,
        etiquette: [],
        relevanceScore,
        category: 'walking'
      });
    }

    return guidance;
  }

  /**
   * Process cycling guidance
   */
  private processCyclingGuidance(keywords: string[], query: string): TransportationGuidance[] {
    const guidance: TransportationGuidance[] = [];
    const cycling = this.regionProfile!.transportation.cycling;

    const bikeKeywords = ['bike', 'bicycle', 'cycling', 'cycle'];
    if (cycling.bikeShare) {
      bikeKeywords.push(...cycling.bikeShare);
    }

    const relevanceScore = this.calculateTransportRelevance(keywords, query, bikeKeywords);

    if (relevanceScore > 0.2) {
      const bikeShareInfo = cycling.bikeShare ? 
        ` Bike share systems available: ${cycling.bikeShare.join(', ')}.` : '';
      
      guidance.push({
        type: 'cycling',
        title: 'Cycling',
        description: `${cycling.infrastructure}.${bikeShareInfo}`,
        culturalNorms: cycling.culturalNotes,
        practicalTips: cycling.culturalNotes,
        etiquette: cycling.culturalNotes,
        relevanceScore,
        category: 'cycling'
      });
    }

    return guidance;
  }

  /**
   * Calculate transportation relevance score
   */
  private calculateTransportRelevance(keywords: string[], query: string, transportKeywords: string[]): number {
    let score = 0;
    const normalizedQuery = query.toLowerCase();

    // Direct keyword matches
    for (const keyword of keywords) {
      for (const transportKeyword of transportKeywords) {
        if (keyword.includes(transportKeyword) || transportKeyword.includes(keyword)) {
          score += 0.3;
        }
      }
    }

    // Direct query matches
    for (const transportKeyword of transportKeywords) {
      if (normalizedQuery.includes(transportKeyword)) {
        score += 0.4;
      }
    }

    return Math.min(score, 1.0);
  }

  /**
   * Check if query is relevant for public transit
   */
  private isRelevantForPublicTransit(intent: string, keywords: string[]): boolean {
    const publicTransitKeywords = ['public', 'transit', 'bus', 'train', 'subway', 'metro'];
    return publicTransitKeywords.some(keyword => 
      intent.includes(keyword) || keywords.some(k => k.includes(keyword))
    );
  }

  /**
   * Check if query is relevant for rideshare
   */
  private isRelevantForRideshare(intent: string, keywords: string[]): boolean {
    const rideshareKeywords = ['rideshare', 'uber', 'lyft', 'taxi', 'ride'];
    return rideshareKeywords.some(keyword => 
      intent.includes(keyword) || keywords.some(k => k.includes(keyword))
    );
  }

  /**
   * Check if query is relevant for walking
   */
  private isRelevantForWalking(intent: string, keywords: string[]): boolean {
    const walkingKeywords = ['walk', 'walking', 'pedestrian', 'foot'];
    return walkingKeywords.some(keyword => 
      intent.includes(keyword) || keywords.some(k => k.includes(keyword))
    );
  }

  /**
   * Check if query is relevant for cycling
   */
  private isRelevantForCycling(intent: string, keywords: string[]): boolean {
    const cyclingKeywords = ['bike', 'bicycle', 'cycling', 'cycle'];
    return cyclingKeywords.some(keyword => 
      intent.includes(keyword) || keywords.some(k => k.includes(keyword))
    );
  }

  /**
   * Assess public transit suitability
   */
  private assessPublicTransitSuitability(intent: string): 'high' | 'medium' | 'low' {
    if (intent.includes('cheap') || intent.includes('affordable') || intent.includes('budget')) {
      return 'high';
    }
    if (intent.includes('fast') || intent.includes('quick')) {
      return 'medium';
    }
    return 'medium'; // Default for public transit
  }

  /**
   * Assess rideshare suitability
   */
  private assessRideshareSuitability(intent: string): 'high' | 'medium' | 'low' {
    if (intent.includes('convenient') || intent.includes('door to door') || intent.includes('luggage')) {
      return 'high';
    }
    if (intent.includes('cheap') || intent.includes('budget')) {
      return 'low';
    }
    return 'medium';
  }

  /**
   * Assess walking suitability based on walkability description
   */
  private assessWalkingSuitability(walkability: string): 'high' | 'medium' | 'low' {
    const walkabilityLower = walkability.toLowerCase();
    if (walkabilityLower.includes('very walkable') || walkabilityLower.includes('highly walkable')) {
      return 'high';
    }
    if (walkabilityLower.includes('somewhat walkable') || walkabilityLower.includes('moderately walkable')) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * Assess cycling suitability based on infrastructure description
   */
  private assessCyclingSuitability(infrastructure: string): 'high' | 'medium' | 'low' {
    const infraLower = infrastructure.toLowerCase();
    if (infraLower.includes('excellent') || infraLower.includes('extensive') || infraLower.includes('bike-friendly')) {
      return 'high';
    }
    if (infraLower.includes('good') || infraLower.includes('adequate') || infraLower.includes('some')) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * Format cultural norms for display
   */
  private formatCulturalNorms(norms: string[]): string {
    if (norms.length === 0) return 'No specific cultural norms noted.';
    if (norms.length === 1) return norms[0];
    return norms.join('. ');
  }
}