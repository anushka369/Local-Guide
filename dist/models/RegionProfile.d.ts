import { SlangDictionary } from './SlangDictionary';
import { FoodCulture } from './FoodCulture';
import { GeographicInfo } from './GeographicInfo';
import { CulturalCustoms } from './CulturalCustoms';
import { TransportInfo } from './TransportInfo';
export interface RegionProfile {
    name: string;
    description: string;
    slang: SlangDictionary;
    food: FoodCulture;
    geography: GeographicInfo;
    customs: CulturalCustoms;
    transportation: TransportInfo;
}
//# sourceMappingURL=RegionProfile.d.ts.map