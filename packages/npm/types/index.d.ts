export type RoomType = "bathroom" | "kitchen" | "bedroom" | "living_room" | "garage" | "hallway";
export type WaterCategory = 1 | 2 | 3;

export interface RoomEstimateInput {
  roomType: RoomType;
  areaSqFt: number;
  category?: WaterCategory;
  cabinetOrVanityAffected?: boolean;
  drywallTearout?: boolean;
}

export interface RoomEstimateResult {
  roomType: RoomType;
  roomLabel: string;
  areaSqFt: number;
  category: WaterCategory;
  mitigationLow: number;
  mitigationHigh: number;
  rebuildLow: number;
  rebuildHigh: number;
  totalLow: number;
  totalHigh: number;
  estimatedDryingDays: number;
  notes: string[];
  disclaimer: string;
}

export interface MultiRoomCostSummary {
  rooms: RoomEstimateResult[];
  totalAreaSqFt: number;
  totalLow: number;
  totalHigh: number;
  maxDryingDays: number;
  disclaimer: string;
}

export function estimateRoomCost(input: RoomEstimateInput): RoomEstimateResult;
export function estimateHomeCost(rooms: RoomEstimateInput[]): MultiRoomCostSummary;
