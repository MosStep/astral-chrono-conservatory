import { SPRITE_DEFS } from "../data/gameData";
import { getAstralTide } from "../engine/gameLogic";
import { GameState } from "../types/game";

interface Props {
  state: GameState;
  onFastForward?: () => void;
}

const TIDE_LABELS = {
  dawn: { label: "Dawn รุ่งอรุณ", color: "#5ce1e6" },
  zenith: { label: "Zenith จุดสูงสุด", color: "#f4b860" },
  eclipse: { label: "Eclipse สุริยุปราคา", color: "#b084f5" },
};

export function ConservatoryStage({ state, onFastForward }: Props) {
  const tide = getAstralTide(state.elapsedSeconds, state.cycleDurationSeconds);
  const tideInfo = TIDE_LABELS[tide];

  return (
    <section className="stage-panel art-nouveau-corner">
      <div className="stage-header">
        <div>
          <div className="game-title">Astral Conservatory</div>
          <span className="layer-badge">
            Layer {state.layer} {state.layer === 1 ? "First Glasshouse" : "Web-of-Alchemy"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="tide-pill" style={{ color: tideInfo.color }}>
            ● {tideInfo.label}
          </span>
          {onFastForward && (
            <button
              type="button"
              className="mini-btn"
              onClick={onFastForward}
              title="เร่งเวลาทดสอบ +60 วินาที"
            >
              +60s
            </button>
          )}
        </div>
      </div>

      <div className="astrolabe-center">
        {/* Neo-Celestial Art Nouveau Astrolabe & Glass Alembic SVG */}
        <svg viewBox="0 0 180 180" className="astrolabe-svg" aria-label="Chrono-Alembic Stage">
          <defs>
            <radialGradient id="vesselGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={tideInfo.color} stopOpacity="0.65" />
              <stop offset="100%" stopColor="#141b36" stopOpacity="0.05" />
            </radialGradient>
          </defs>
          <circle cx="90" cy="90" r="78" fill="url(#vesselGlow)" />
          <g className="spin-slow">
            <circle
              cx="90"
              cy="90"
              r="72"
              fill="none"
              stroke="#d6a96e"
              strokeWidth="1.2"
              strokeDasharray="6 4"
            />
            <circle cx="90" cy="18" r="3" fill="#f2d2a2" />
            <circle cx="90" cy="162" r="3" fill="#f2d2a2" />
          </g>
          <g className="spin-reverse">
            <circle
              cx="90"
              cy="90"
              r="54"
              fill="none"
              stroke="#f2d2a2"
              strokeWidth="1"
              opacity="0.7"
            />
            <polygon
              points="90,40 133,115 47,115"
              fill="none"
              stroke={tideInfo.color}
              strokeWidth="1"
              opacity="0.6"
            />
          </g>
          {/* Central Crescent Alembic Flask */}
          <path
            d="M74 62 L106 62 L100 84 C112 94 114 114 102 126 C92 135 88 135 78 126 C66 114 68 94 80 84 Z"
            fill="rgba(16, 24, 52, 0.85)"
            stroke="#f2d2a2"
            strokeWidth="1.6"
          />
          <circle cx="90" cy="108" r="14" fill={tideInfo.color} opacity="0.55" />
          <circle cx="90" cy="108" r="6" fill="#ffffff" opacity="0.7" />
        </svg>

        {/* Active Glass Sprites perched in the observatory */}
        <div className="sprite-shelf">
          <div style={{ fontSize: 10.5, color: "var(--brass-bright)", fontWeight: 700 }}>
            ภูตประจำสถานี ({state.sprites.length}/4)
          </div>
          {state.sprites.length === 0 ? (
            <div className="sprite-chip" style={{ color: "var(--text-muted)" }}>
              <span>ยังไม่มีภูตคริสตัล</span>
            </div>
          ) : (
            state.sprites.map((sp) => {
              const def = SPRITE_DEFS.find((d) => d.id === sp.id);
              return (
                <div key={sp.id} className="sprite-chip">
                  <span>{def?.name ?? sp.id}</span>
                  <span style={{ color: "var(--cyan-aurora)", fontWeight: 700 }}>Lv.{sp.level}</span>
                </div>
              );
            })
          )}
          <div style={{ fontSize: 10, color: "var(--text-muted)" }}>
            สะสม Dew: {Math.floor(state.totalDewEarned)} /{" "}
            {state.layer === 1 ? "240 (ปลดล็อก Layer 2)" : "พร้อมกลั่น Hexad"}
          </div>
        </div>
      </div>

      <div className="echo-whisper">“{state.lastEchoLine}”</div>
    </section>
  );
}
