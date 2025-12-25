export interface LocalDish {
    name: string;
    description: string;
    ingredients?: string[];
    category: string;
    culturalSignificance?: string;
}
export interface Restaurant {
    name: string;
    type: string;
    location: string;
    description: string;
    priceRange?: string;
    culturalNote?: string;
}
export interface FoodCulture {
    dishes: LocalDish[];
    restaurants: Restaurant[];
    foodCustoms: string[];
    dietaryNorms: string[];
}
//# sourceMappingURL=FoodCulture.d.ts.map