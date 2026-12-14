import { createInitialState, tickGame } from "./gameLogic";
import { GameState } from "../types/game";

export const SAVE_STORAGE_KEY = "astral_chrono_conservatory_save_v1";
export const MAX_OFFLINE_SECONDS = 24 * 3600; // 24-hour non-punitive offline cap

export interface SavePayload {
  version: 1;
  savedAtMs: number;
  state: GameState;
}

export interface OfflineLoadResult {
  state: GameState;
  offlineSecondsApplied: number;
  offlineDewGained: number;
}

export function applyOfflineElapsed(
  savedState: GameState,
  savedAtMs: number,
  nowMs: number
): OfflineLoadResult {
  const rawSeconds = Math.max(0, (nowMs - savedAtMs) / 1000);
  const cappedSeconds = Math.min(MAX_OFFLINE_SECONDS, rawSeconds);

  if (cappedSeconds < 5) {
    return {
      state: savedState,
      offlineSecondsApplied: 0,
      offlineDewGained: 0,
    };
  }

  // Step offline ticks in manageable chunks to reflect Astral Tide cycle fairly
  const chunk = 15;
  let current = savedState;
  let remaining = cappedSeconds;
  while (remaining > 0) {
    const dt = Math.min(chunk, remaining);
    current = tickGame(current, dt);
    remaining -= dt;
  }

  return {
    state: current,
    offlineSecondsApplied: cappedSeconds,
    offlineDewGained: Math.max(0, current.resources.dew - savedState.resources.dew),
  };
}

export function saveGameState(state: GameState, nowMs = Date.now()): void {
  try {
    const payload: SavePayload = { version: 1, savedAtMs: nowMs, state };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
}

export function loadGameState(nowMs = Date.now()): OfflineLoadResult {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      return { state: createInitialState(), offlineSecondsApplied: 0, offlineDewGained: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<SavePayload>;
    if (parsed.version !== 1 || !parsed.state || typeof parsed.savedAtMs !== "number") {
      return { state: createInitialState(), offlineSecondsApplied: 0, offlineDewGained: 0 };
    }
    // Merge with initial state defaults for forward compatibility
    const base = createInitialState();
    const merged: GameState = {
      ...base,
      ...parsed.state,
      resources: { ...base.resources, ...parsed.state.resources },
      botanicalLevels: { ...base.botanicalLevels, ...parsed.state.botanicalLevels },
    };
    return applyOfflineElapsed(merged, parsed.savedAtMs, nowMs);
  } catch {
    return { state: createInitialState(), offlineSecondsApplied: 0, offlineDewGained: 0 };
  }
}

export function clearSavedGameState(): GameState {
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return createInitialState();
}
