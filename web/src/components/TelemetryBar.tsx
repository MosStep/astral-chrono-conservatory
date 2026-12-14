import { BarChart3, PlayCircle } from "lucide-react";
import { computeProductionBreakdown, DAILY_AD_CAP } from "../engine/gameLogic";
import { GameState } from "../types/game";

interface Props {
  state: GameState;
  onOpenBreakdown: () => void;
  onWatchRewardedAd: () => void;
}

export function TelemetryBar({ state, onOpenBreakdown, onWatchRewardedAd }: Props) {
  const breakdown = computeProductionBreakdown(state);
  const boostActive = state.adBoostRemainingSeconds > 0;

  return (
    <section className="telemetry-panel">
      <div className="resource-strip">
        <div className="res-pill">
          <span className="res-label">💧 Dew</span>
          <span className="res-value" style={{ color: "#5ce1e6" }}>
            {state.resources.dew.toFixed(0)}
          </span>
        </div>
        <div className="res-pill">
          <span className="res-label">🌙 Lunar</span>
          <span className="res-value" style={{ color: "#b8c9ff" }}>
            {state.resources.lunarHerb.toFixed(0)}
          </span>
        </div>
        <div className="res-pill">
          <span className="res-label">☀️ Solar</span>
          <span className="res-value" style={{ color: "#f4b860" }}>
            {state.resources.solarMoss.toFixed(0)}
          </span>
        </div>
        <div className="res-pill">
          <span className="res-label">✨ Dust</span>
          <span className="res-value" style={{ color: "#f1cfa0" }}>
            {state.resources.temporalDust.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="telemetry-actions">
        <div className="residue-bar-wrap">
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10 }}>
            <span style={{ color: "var(--text-muted)" }}>
              ⚠ Paradox Residue: {state.resources.residue.toFixed(1)}%
            </span>
            <span style={{ color: "var(--cyan-aurora)" }}>
              +{breakdown.effectiveDewPerSec.toFixed(1)}/s
            </span>
          </div>
          <div className="residue-track">
            <div
              className="residue-fill"
              style={{ width: `${Math.min(100, state.resources.residue)}%` }}
            />
          </div>
        </div>

        <button type="button" className="mini-btn" onClick={onOpenBreakdown}>
          <BarChart3 size={13} />
          สมการ
        </button>

        <button
          type="button"
          className={`mini-btn ${boostActive ? "active-boost" : ""}`}
          onClick={onWatchRewardedAd}
          disabled={state.adsWatchedToday >= DAILY_AD_CAP}
        >
          <PlayCircle size={13} />
          {boostActive
            ? `x1.5 (${Math.ceil(state.adBoostRemainingSeconds)}s)`
            : `x1.5 (${state.adsWatchedToday}/${DAILY_AD_CAP})`}
        </button>
      </div>
    </section>
  );
}
