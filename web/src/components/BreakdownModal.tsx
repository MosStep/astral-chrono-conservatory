import { computeProductionBreakdown } from "../engine/gameLogic";
import { GameState } from "../types/game";

interface Props {
  state: GameState;
  onClose: () => void;
}

export function BreakdownModal({ state, onClose }: Props) {
  const b = computeProductionBreakdown(state);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="card-title" style={{ fontSize: 14.5, color: "var(--brass-bright)" }}>
          สมการตัวคูณผลผลิต (Theorycrafting Breakdown)
        </div>
        <div className="card-sub" style={{ marginTop: 4 }}>
          สูตร: Output = Base · Tide · Sprite · Residue · RewardedBoost
        </div>

        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>ฐานน้ำค้าง (Lv.{state.botanicalLevels.dew}^1.18)</span>
            <strong>{b.baseDewPerSec.toFixed(2)}/s</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>กระแสน้ำเวลา (Astral Tide)</span>
            <strong style={{ color: "var(--cyan-aurora)" }}>×{b.tideMultiplier.toFixed(2)}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>ภูตประจำเรือนกระจก (Sprites)</span>
            <strong style={{ color: "#a4d4ae" }}>×{b.spriteGreenhouseMultiplier.toFixed(2)}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>ผลกระทบ Paradox Residue (พื้นขั้นต่ำ 0.45)</span>
            <strong style={{ color: "var(--violet-astral)" }}>×{b.residueFactor.toFixed(2)}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Opt-in Rewarded Boost</span>
            <strong style={{ color: "var(--amber-solar)" }}>×{b.adBoostMultiplier.toFixed(2)}</strong>
          </div>
          <hr style={{ borderColor: "var(--brass-border)", width: "100%", margin: "4px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5 }}>
            <span>ผลผลิตสุทธิ (Starlight Dew)</span>
            <strong style={{ color: "var(--brass-bright)" }}>
              {b.effectiveDewPerSec.toFixed(2)}/s
            </strong>
          </div>
        </div>

        <button
          type="button"
          className="primary-btn"
          style={{ width: "100%", marginTop: 12 }}
          onClick={onClose}
        >
          ปิดหน้าต่างสมการ
        </button>
      </div>
    </div>
  );
}
