import { describe, expect, it } from "vitest";
import {
  buyBotanicalUpgrade,
  createInitialState,
  DAILY_AD_CAP,
  getAstralTide,
  getResidueFactor,
  incubateOrLevelSprite,
  LAYER_2_UNLOCK_DEW,
  recycleResidue,
  runAlchemyReaction,
  tapConservatory,
  tickGame,
  triggerRewardedAdMock,
} from "./gameLogic";
import { applyOfflineElapsed, MAX_OFFLINE_SECONDS } from "./storage";

describe("Astral Chrono-Conservatory Engine (Layers 1-2)", () => {
  it("cycles smoothly through Dawn, Zenith, and Eclipse", () => {
    expect(getAstralTide(0, 90)).toBe("dawn");
    expect(getAstralTide(35, 90)).toBe("zenith");
    expect(getAstralTide(65, 90)).toBe("eclipse");
  });

  it("applies non-punitive residue dampening with a 0.45x floor", () => {
    expect(getResidueFactor(0)).toBe(1);
    expect(getResidueFactor(100)).toBeGreaterThanOrEqual(0.45);
    expect(getResidueFactor(999)).toBe(0.45);
  });

  it("unlocks Layer 2 and lore fragments when dew threshold is reached", () => {
    let state = createInitialState();
    state = tickGame(state, 120);
    expect(state.totalDewEarned).toBeGreaterThanOrEqual(LAYER_2_UNLOCK_DEW);
    expect(state.layer).toBe(2);
    expect(state.unlockedLoreIds).toContain("coffee_rings");
    expect(state.unlockedLoreIds).toContain("pocket_watches");
  });

  it("runs Layer 2 Hexad alchemy reaction and recycles residue into Temporal Dust", () => {
    let state = createInitialState();
    state = {
      ...state,
      layer: 2,
      resources: {
        ...state.resources,
        dew: 100,
        lunarHerb: 30,
      },
    };
    state = runAlchemyReaction(state, "distill_mercury");
    expect(state.resources.mercury).toBeGreaterThanOrEqual(2);
    expect(state.resources.residue).toBeGreaterThan(0);

    const beforeDust = state.resources.temporalDust;
    state = recycleResidue(state);
    expect(state.resources.temporalDust).toBeGreaterThan(beforeDust);
    expect(state.unlockedLoreIds).toContain("residue_whisper");
  });

  it("incubates Dew-Fox and applies greenhouse multiplier", () => {
    let state = createInitialState();
    state = buyBotanicalUpgrade(state, "dew");
    expect(state.botanicalLevels.dew).toBe(2);

    state = {
      ...state,
      resources: { ...state.resources, dew: 200 },
    };
    state = incubateOrLevelSprite(state, "dewFox");
    expect(state.sprites).toHaveLength(1);
    expect(state.sprites[0].assignedTo).toBe("greenhouse");
  });

  it("enforces daily cap on opt-in rewarded video boosts", () => {
    let state = createInitialState();
    for (let i = 0; i < DAILY_AD_CAP + 2; i++) {
      state = triggerRewardedAdMock(state);
    }
    expect(state.adsWatchedToday).toBe(DAILY_AD_CAP);
    expect(state.adBoostRemainingSeconds).toBeGreaterThan(0);
  });

  it("applies offline progress fairly and caps elapsed time at 24h", () => {
    const start = createInitialState();
    const res = applyOfflineElapsed(start, 0, (MAX_OFFLINE_SECONDS + 5000) * 1000);
    expect(res.offlineSecondsApplied).toBe(MAX_OFFLINE_SECONDS);
    expect(res.offlineDewGained).toBeGreaterThan(0);
    expect(res.state.layer).toBe(2);
  });

  it("grants immediate Dew and unlocks Layer 2 on conservatory tap", () => {
    let state = createInitialState();
    const tap1 = tapConservatory(state);
    expect(tap1.gainedDew).toBeGreaterThanOrEqual(1.2);
    expect(tap1.state.resources.dew).toBeGreaterThan(state.resources.dew);

    state = { ...tap1.state, totalDewEarned: LAYER_2_UNLOCK_DEW - 0.5 };
    const tapUnlock = tapConservatory(state);
    expect(tapUnlock.state.layer).toBe(2);
  });
});
