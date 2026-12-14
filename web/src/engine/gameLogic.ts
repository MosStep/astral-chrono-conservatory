import { ALCHEMY_RECIPES, BOTANICAL_DEFS, SPRITE_DEFS } from "../data/gameData";
import {
  GameState,
  ProductionBreakdown,
  ResourceId,
  StationId,
  TidePhase,
} from "../types/game";

export const LAYER_2_UNLOCK_DEW = 240;
export const DAILY_AD_CAP = 3;
export const AD_BOOST_DURATION_SEC = 180; // 3 minutes in prototype for easy testing

export function createInitialState(): GameState {
  return {
    layer: 1,
    elapsedSeconds: 0,
    cycleDurationSeconds: 90, // 30s per Astral Tide phase in prototype
    totalDewEarned: 0,
    resources: {
      dew: 12,
      lunarHerb: 0,
      solarMoss: 0,
      starAshRoot: 0,
      mercury: 0,
      sulfur: 0,
      chronoSalt: 0,
      mist: 0,
      quartz: 0,
      obsidian: 0,
      residue: 0,
      temporalDust: 0,
    },
    botanicalLevels: {
      dew: 1,
      lunarHerb: 0,
      solarMoss: 0,
      starAshRoot: 0,
    },
    alembicLevel: 1,
    sprites: [],
    unlockedLoreIds: ["opening_echo"],
    adsWatchedToday: 0,
    adBoostRemainingSeconds: 0,
    lastEchoLine: "อย่าเพิ่งแตะขวดปรอทใบนั้น... เริ่มจากหยดน้ำค้างก่อนก็แล้วกัน",
  };
}

export function getAstralTide(elapsedSeconds: number, cycleDurationSeconds: number): TidePhase {
  const safeCycle = Math.max(3, cycleDurationSeconds);
  const progress = (elapsedSeconds % safeCycle) / safeCycle;
  if (progress < 1 / 3) return "dawn";
  if (progress < 2 / 3) return "zenith";
  return "eclipse";
}

export function getUpgradeCost(baseCost: number, growth: number, currentLevel: number): number {
  return Math.floor(baseCost * Math.pow(growth, Math.max(0, currentLevel)));
}

export function getResidueFactor(residue: number): number {
  // Non-punitive soft dampening: floors at 0.45x even at 100% residue
  const ratio = Math.max(0, Math.min(1, residue / 100));
  return Math.max(0.45, 1 - 0.55 * ratio);
}

export function getSpriteStationMultiplier(state: GameState, station: StationId): number {
  let bonus = 0;
  for (const owned of state.sprites) {
    if (owned.assignedTo !== station) continue;
    const def = SPRITE_DEFS.find((s) => s.id === owned.id);
    if (!def) continue;
    // Slight synergy penalty if placed off-role, still positive (no punishment)
    const roleFactor = def.preferredStation === station ? 1.0 : 0.4;
    bonus += def.bonusPerLevel * owned.level * roleFactor;
  }
  return 1 + bonus;
}

export function computeProductionBreakdown(state: GameState): ProductionBreakdown {
  const tide = getAstralTide(state.elapsedSeconds, state.cycleDurationSeconds);
  const tideMultiplier = tide === "dawn" ? 1.25 : tide === "zenith" ? 1.35 : 1.05;
  const spriteGreenhouseMultiplier = getSpriteStationMultiplier(state, "greenhouse");
  const residueFactor = getResidueFactor(state.resources.residue);
  const adBoostMultiplier = state.adBoostRemainingSeconds > 0 ? 1.5 : 1.0;

  const dewDef = BOTANICAL_DEFS[0];
  const baseDewPerSec = dewDef.basePerSec * Math.pow(state.botanicalLevels.dew, 1.18);
  const effectiveDewPerSec =
    baseDewPerSec *
    tideMultiplier *
    spriteGreenhouseMultiplier *
    residueFactor *
    adBoostMultiplier;

  return {
    baseDewPerSec,
    tideMultiplier,
    spriteGreenhouseMultiplier,
    residueFactor,
    adBoostMultiplier,
    effectiveDewPerSec,
  };
}

export function tickGame(state: GameState, deltaSeconds: number): GameState {
  if (deltaSeconds <= 0) return state;

  const nextElapsed = state.elapsedSeconds + deltaSeconds;
  const tide = getAstralTide(nextElapsed, state.cycleDurationSeconds);
  const breakdown = computeProductionBreakdown(state);
  const nextResources: Record<ResourceId, number> = { ...state.resources };

  // Botanical generation
  const dewGained = breakdown.effectiveDewPerSec * deltaSeconds;
  nextResources.dew += dewGained;
  const nextTotalDew = state.totalDewEarned + dewGained;

  for (const def of BOTANICAL_DEFS.slice(1)) {
    const lvl = state.botanicalLevels[def.id];
    if (lvl <= 0) continue;
    const favoredBoost = def.favoredTide === tide ? 1.4 : 1.0;
    const rate =
      def.basePerSec *
      Math.pow(lvl, 1.15) *
      favoredBoost *
      breakdown.spriteGreenhouseMultiplier *
      breakdown.residueFactor *
      breakdown.adBoostMultiplier;
    nextResources[def.id] += rate * deltaSeconds;
  }

  // Auto-recycle Paradox Residue if Slag-Beetle or any sprite is assigned to recycler
  if (state.layer >= 2 && nextResources.residue > 0) {
    const recyclerMult = getSpriteStationMultiplier(state, "recycler");
    if (recyclerMult > 1.0) {
      const autoRate = (recyclerMult - 1.0) * 3.0 * deltaSeconds;
      const recycled = Math.min(nextResources.residue, autoRate);
      nextResources.residue -= recycled;
      nextResources.temporalDust += recycled * 0.75;
    }
  }

  // Layer 2 unlock & lore triggers
  let nextLayer = state.layer;
  const unlockedLore = new Set(state.unlockedLoreIds);
  let nextEcho = state.lastEchoLine;

  if (nextTotalDew >= 150 && !unlockedLore.has("coffee_rings")) {
    unlockedLore.add("coffee_rings");
    nextEcho = "คราบกาแฟบนโต๊ะ... ทำไมรอยขอบแก้วทุกวงถึงวางซ้อนทับองศาเดียวกันเป๊ะ?";
  }

  if (nextLayer === 1 && nextTotalDew >= LAYER_2_UNLOCK_DEW) {
    nextLayer = 2;
    unlockedLore.add("pocket_watches");
    nextEcho = "ปลดล็อกเตากลั่น Hexad แล้ว! แต่ทำไมใต้วงเวทย์ถึงมีเฟืองนาฬิกาพกที่ร้าวอยู่...";
  }

  const nextAdRemaining = Math.max(0, state.adBoostRemainingSeconds - deltaSeconds);

  return {
    ...state,
    layer: nextLayer,
    elapsedSeconds: nextElapsed,
    totalDewEarned: nextTotalDew,
    resources: nextResources,
    unlockedLoreIds: Array.from(unlockedLore),
    adBoostRemainingSeconds: nextAdRemaining,
    lastEchoLine: nextEcho,
  };
}

export function buyBotanicalUpgrade(
  state: GameState,
  id: "dew" | "lunarHerb" | "solarMoss" | "starAshRoot"
): GameState {
  const def = BOTANICAL_DEFS.find((b) => b.id === id);
  if (!def) return state;
  const currentLvl = state.botanicalLevels[id];
  const cost = getUpgradeCost(def.baseCost, def.costGrowth, currentLvl);
  if (state.resources.dew < cost) return state;

  return {
    ...state,
    resources: {
      ...state.resources,
      dew: state.resources.dew - cost,
    },
    botanicalLevels: {
      ...state.botanicalLevels,
      [id]: currentLvl + 1,
    },
  };
}

export function runAlchemyReaction(state: GameState, recipeId: string): GameState {
  if (state.layer < 2) return state;
  const recipe = ALCHEMY_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return state;

  for (const [resId, req] of Object.entries(recipe.inputs)) {
    if (req !== undefined && state.resources[resId as ResourceId] < req) {
      return state;
    }
  }

  const nextResources: Record<ResourceId, number> = { ...state.resources };
  for (const [resId, req] of Object.entries(recipe.inputs)) {
    if (req !== undefined) {
      nextResources[resId as ResourceId] -= req;
    }
  }

  const alembicMult = getSpriteStationMultiplier(state, "alembic");
  const bonusAmount = recipe.outputAmount * alembicMult;
  nextResources[recipe.outputId] += bonusAmount;

  const tide = getAstralTide(state.elapsedSeconds, state.cycleDurationSeconds);
  const eclipseResidueFactor = tide === "eclipse" ? 1.5 : 1.0;
  nextResources.residue = Math.min(
    100,
    nextResources.residue + recipe.residueGenerated * eclipseResidueFactor
  );

  return {
    ...state,
    resources: nextResources,
  };
}

export function recycleResidue(state: GameState): GameState {
  if (state.layer < 2 || state.resources.residue < 1) return state;
  const amount = Math.min(state.resources.residue, 15);
  const unlockedLore = new Set(state.unlockedLoreIds);
  let nextEcho = state.lastEchoLine;

  if (!unlockedLore.has("residue_whisper")) {
    unlockedLore.add("residue_whisper");
    nextEcho = "ควันกากเวลาส่งเสียงกระซิบแผ่วเบา: 'คราวนี้อย่าลืมปิดวาล์ว' ก่อนสลายเป็นฝุ่นทอง";
  }

  return {
    ...state,
    resources: {
      ...state.resources,
      residue: state.resources.residue - amount,
      temporalDust: state.resources.temporalDust + amount * 0.85,
    },
    unlockedLoreIds: Array.from(unlockedLore),
    lastEchoLine: nextEcho,
  };
}

export function incubateOrLevelSprite(state: GameState, spriteId: string): GameState {
  const def = SPRITE_DEFS.find((s) => s.id === spriteId);
  if (!def) return state;

  const existing = state.sprites.find((s) => s.id === spriteId);
  const scale = existing ? Math.pow(1.45, existing.level) : 1;
  const dewReq = Math.floor(def.dewCost * scale);
  const dustReq = Math.floor(def.dustCost * scale);

  if (state.resources.dew < dewReq || state.resources.temporalDust < dustReq) {
    return state;
  }

  const nextSprites = existing
    ? state.sprites.map((s) => (s.id === spriteId ? { ...s, level: s.level + 1 } : s))
    : [...state.sprites, { id: spriteId, level: 1, assignedTo: def.preferredStation }];

  return {
    ...state,
    resources: {
      ...state.resources,
      dew: state.resources.dew - dewReq,
      temporalDust: state.resources.temporalDust - dustReq,
    },
    sprites: nextSprites,
  };
}

export function assignSprite(
  state: GameState,
  spriteId: string,
  station: StationId | null
): GameState {
  return {
    ...state,
    sprites: state.sprites.map((s) => (s.id === spriteId ? { ...s, assignedTo: station } : s)),
  };
}

export function triggerRewardedAdMock(state: GameState): GameState {
  if (state.adsWatchedToday >= DAILY_AD_CAP) return state;
  return {
    ...state,
    adsWatchedToday: state.adsWatchedToday + 1,
    adBoostRemainingSeconds: state.adBoostRemainingSeconds + AD_BOOST_DURATION_SEC,
  };
}

export function tapConservatory(state: GameState): { state: GameState; gainedDew: number } {
  const breakdown = computeProductionBreakdown(state);
  const gainedDew = Math.max(1.2, breakdown.effectiveDewPerSec * 0.65);
  const nextTotal = state.totalDewEarned + gainedDew;
  const unlockedLore = new Set(state.unlockedLoreIds);
  let nextLayer = state.layer;
  let nextEcho = state.lastEchoLine;

  if (nextTotal >= 150 && !unlockedLore.has("coffee_rings")) {
    unlockedLore.add("coffee_rings");
    nextEcho = "คราบกาแฟบนโต๊ะ... ทำไมรอยขอบแก้วทุกวงถึงวางซ้อนทับองศาเดียวกันเป๊ะ?";
  }
  if (nextLayer === 1 && nextTotal >= LAYER_2_UNLOCK_DEW) {
    nextLayer = 2;
    unlockedLore.add("pocket_watches");
    nextEcho = "ปลดล็อกเตากลั่น Hexad แล้ว! แต่ทำไมใต้วงเวทย์ถึงมีเฟืองนาฬิกาพกที่ร้าวอยู่...";
  }

  return {
    gainedDew,
    state: {
      ...state,
      layer: nextLayer,
      totalDewEarned: nextTotal,
      resources: {
        ...state.resources,
        dew: state.resources.dew + gainedDew,
      },
      unlockedLoreIds: Array.from(unlockedLore),
      lastEchoLine: nextEcho,
    },
  };
}
