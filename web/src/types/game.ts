export type TidePhase = "dawn" | "zenith" | "eclipse";

export type ResourceId =
  | "dew"
  | "lunarHerb"
  | "solarMoss"
  | "starAshRoot"
  | "mercury"
  | "sulfur"
  | "chronoSalt"
  | "mist"
  | "quartz"
  | "obsidian"
  | "residue"
  | "temporalDust";

export type StationId = "greenhouse" | "alembic" | "recycler";

export type TabId = "greenhouse" | "alembic" | "homunculi" | "codex" | "shop";

export interface BotanicalUpgradeDef {
  id: "dew" | "lunarHerb" | "solarMoss" | "starAshRoot";
  nameTh: string;
  nameEn: string;
  baseCost: number;
  costGrowth: number;
  basePerSec: number;
  favoredTide?: TidePhase;
  description: string;
}

export interface AlchemyRecipeDef {
  id: string;
  nameTh: string;
  outputId: ResourceId;
  outputAmount: number;
  inputs: Partial<Record<ResourceId, number>>;
  polarity: "solar" | "lunar" | "cross";
  residueGenerated: number;
  unlockNote: string;
}

export interface SpriteDef {
  id: string;
  name: string;
  nameTh: string;
  imagePath: string;
  role: "harvester" | "refinery" | "chrono" | "synergy";
  preferredStation: StationId;
  dustCost: number;
  dewCost: number;
  bonusPerLevel: number;
  description: string;
}

export interface OwnedSprite {
  id: string;
  level: number;
  assignedTo: StationId | null;
}

export interface ProductionBreakdown {
  baseDewPerSec: number;
  tideMultiplier: number;
  spriteGreenhouseMultiplier: number;
  residueFactor: number;
  adBoostMultiplier: number;
  effectiveDewPerSec: number;
}

export interface GameState {
  layer: 1 | 2;
  elapsedSeconds: number;
  cycleDurationSeconds: number;
  totalDewEarned: number;
  resources: Record<ResourceId, number>;
  botanicalLevels: Record<"dew" | "lunarHerb" | "solarMoss" | "starAshRoot", number>;
  alembicLevel: number;
  sprites: OwnedSprite[];
  unlockedLoreIds: string[];
  adsWatchedToday: number;
  adBoostRemainingSeconds: number;
  lastEchoLine: string;
}

export interface TopUpOfferDef {
  id: string;
  category: "starter" | "monthly" | "feature" | "gems";
  title: string;
  subtitle: string;
  priceThb: number;
  badge?: string;
  contents: string[];
  highlight?: boolean;
}
