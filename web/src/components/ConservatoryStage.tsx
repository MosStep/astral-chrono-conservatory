import { SPRITE_DEFS } from "../data/gameData";
import { getAstralTide } from "../engine/gameLogic";
import { GameState } from "../types/game";
import { AlchemyIcon } from "./AlchemyIcons";

interface Props {
  state: GameState;
  onFastForward?: () => void;
}

const TIDE_LABELS = {
  dawn: { label: "Dawn รุ่งอรุณ", color: "#78c4c2", icon: "tideDawn" as const },
  zenith: { label: "Zenith จุดสูงสุด", color: "#deb068", icon: "tideZenith" as const },
  eclipse: { label: "Eclipse สุริยุปราคา", color: "#b094d8", icon: "tideEclipse" as const },
};

export function ConservatoryStage({ state, onFastForward }: Props) {
  const tide = getAstralTide(state.elapsedSeconds, state.cycleDurationSeconds);
  const tideInfo = TIDE_LABELS[tide];

  return (
    <section
      className="stage-panel stage-illustrated art-nouveau-corner"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(11,16,36,0.72) 0%, rgba(11,16,36,0.18) 38%, rgba(11,16,36,0.88) 100%), url("./assets/conservatory_stage_9x16.jpg")`,
      }}
    >
      <div className="stage-header">
        <div>
          <div className="game-title">Astral Conservatory</div>
          <span className="layer-badge">
            Layer {state.layer} {state.layer === 1 ? "First Glasshouse" : "Web-of-Alchemy"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="tide-pill" style={{ color: tideInfo.color }}>
            <AlchemyIcon name={tideInfo.icon} size={13} />
            {tideInfo.label}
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

      <div className="stage-middle-overlay">
        <div className="sprite-dock">
          {state.sprites.length === 0 ? (
            <div className="sprite-dock-empty">
              ยังไม่มีโฮมุนคูลัส — ฟักภูตตัวแรกในแท็บโฮมุนคูลัส
            </div>
          ) : (
            state.sprites.map((sp) => {
              const def = SPRITE_DEFS.find((d) => d.id === sp.id);
              return (
                <div key={sp.id} className="sprite-portrait-chip">
                  {def?.imagePath && (
                    <img
                      src={def.imagePath}
                      alt={def.name}
                      className="sprite-thumb-round"
                    />
                  )}
                  <div className="sprite-portrait-meta">
                    <span className="sprite-portrait-name">{def?.name ?? sp.id}</span>
                    <span className="sprite-portrait-lvl">Lv.{sp.level}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="stage-progress-pill">
          Dew สะสม: {Math.floor(state.totalDewEarned)}
          {state.layer === 1 ? " / 240 (ปลดล็อก Layer 2)" : " (Web-of-Alchemy)"}
        </div>
      </div>

      <div className="echo-whisper">“{state.lastEchoLine}”</div>
    </section>
  );
}
