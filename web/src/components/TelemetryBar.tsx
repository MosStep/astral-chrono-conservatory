import { BarChart3, PlayCircle } from "lucide-react";
import { computeProductionBreakdown, DAILY_AD_CAP } from "../engine/gameLogic";
import { GameState } from "../types/game";
import { AlchemyIcon } from "./AlchemyIcons";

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
          <span className="res-label-row">
            <AlchemyIcon name="dew" size={13} /> Dew
          </span>
          <span className="res-value" style={{ color: "#78c4c2" }}>
            {state.resources.dew.toFixed(0)}
          </span>
        </div>
        <div className="res-pill">
          <span className="res-label-row">
            <AlchemyIcon name="lunarHerb" size={13} /> Lunar
          </span>
          <span className="res-value" style={{ color: "#b8c9f0" }}>
            {state.resources.lunarHerb.toFixed(0)}
          </span>
        </div>
        <div className="res-pill">
          <span className="res-label-row">
            <AlchemyIcon name="solarMoss" size={13} /> Solar
          </span>
          <span className="res-value" style={{ color: "#deb068" }}>
            {state.resources.solarMoss.toFixed(0)}
          </span>
        </div>
        <div className="res-pill">
          <span className="res-label-row">
            <AlchemyIcon name="temporalDust" size={13} /> Dust
          </span>
          <span className="res-value" style={{ color: "#d6b482" }}>
            {state.resources.temporalDust.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="telemetry-actions">
        <div className="residue-bar-wrap">
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10 }}>
            <span className="res-label-row" style={{ color: "var(--text-muted)" }}>
              <AlchemyIcon name="residue" size={12} /> Paradox Residue: {state.resources.residue.toFixed(1)}%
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
