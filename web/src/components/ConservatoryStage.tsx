import React, { useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { SPRITE_DEFS } from "../data/gameData";
import { getAstralTide } from "../engine/gameLogic";
import { getSfxMuted, playGlassTap, setSfxMuted } from "../engine/sfx";
import { GameState } from "../types/game";
import { AlchemyIcon } from "./AlchemyIcons";

interface Props {
  state: GameState;
  onFastForward?: () => void;
  onTapStage: () => number;
}

interface TapEffect {
  id: number;
  x: number;
  y: number;
  amount: number;
}

const AMBIENT_MOTES = [
  { left: "14%", delay: "0s", dur: "6.5s", size: 4 },
  { left: "26%", delay: "1.4s", dur: "7.8s", size: 3 },
  { left: "38%", delay: "0.8s", dur: "5.8s", size: 5 },
  { left: "49%", delay: "2.2s", dur: "7.2s", size: 4 },
  { left: "55%", delay: "3.1s", dur: "6.1s", size: 3 },
  { left: "64%", delay: "0.4s", dur: "8.2s", size: 5 },
  { left: "73%", delay: "2.7s", dur: "6.9s", size: 4 },
  { left: "84%", delay: "1.9s", dur: "7.4s", size: 3 },
  { left: "20%", delay: "3.8s", dur: "6.4s", size: 3 },
  { left: "44%", delay: "4.2s", dur: "7.0s", size: 4 },
  { left: "68%", delay: "4.8s", dur: "5.9s", size: 3 },
  { left: "90%", delay: "1.1s", dur: "6.8s", size: 4 },
];

const TIDE_LABELS = {
  dawn: { label: "Dawn รุ่งอรุณ", color: "#78c4c2", icon: "tideDawn" as const },
  zenith: { label: "Zenith จุดสูงสุด", color: "#deb068", icon: "tideZenith" as const },
  eclipse: { label: "Eclipse สุริยุปราคา", color: "#b094d8", icon: "tideEclipse" as const },
};

export function ConservatoryStage({ state, onFastForward, onTapStage }: Props) {
  const tide = getAstralTide(state.elapsedSeconds, state.cycleDurationSeconds);
  const tideInfo = TIDE_LABELS[tide];
  const stageRef = useRef<HTMLElement | null>(null);
  const nextId = useRef(1);
  const [tapEffects, setTapEffects] = useState<TapEffect[]>([]);
  const [muted, setMuted] = useState(() => getSfxMuted());

  const handleStageClick = (e: React.MouseEvent<HTMLElement>) => {
    // Ignore taps on header buttons
    if ((e.target as HTMLElement).closest("button")) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const gained = onTapStage();
    playGlassTap();

    const id = nextId.current++;
    setTapEffects((prev) => [...prev.slice(-7), { id, x, y, amount: gained }]);
    window.setTimeout(() => {
      setTapEffects((prev) => prev.filter((item) => item.id !== id));
    }, 850);
  };

  const toggleSound = () => {
    const next = !muted;
    setSfxMuted(next);
    setMuted(next);
    if (!next) playGlassTap();
  };

  return (
    <section
      ref={stageRef}
      className="stage-panel art-nouveau-corner"
      onClick={handleStageClick}
      role="button"
      tabIndex={0}
      aria-label="แตะเรือนกระจกเพื่อกลั่นน้ำค้าง"
    >
      {/* Breathing illustrated gouache backdrop */}
      <div
        className="stage-bg-layer"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(11,16,36,0.72) 0%, rgba(11,16,36,0.14) 40%, rgba(11,16,36,0.9) 100%), url("./assets/conservatory_stage_9x16.jpg")`,
        }}
      />

      {/* Subtle rotating brass astrolabe filigree overlay */}
      <svg className="stage-astrolabe-overlay" viewBox="0 0 240 240" aria-hidden="true">
        <g className="spin-slow" opacity="0.28">
          <circle
            cx="120"
            cy="108"
            r="84"
            fill="none"
            stroke="#d6a96e"
            strokeWidth="0.9"
            strokeDasharray="6 8"
          />
          <circle cx="120" cy="24" r="2.2" fill="#f2d2a2" />
          <circle cx="120" cy="192" r="2.2" fill="#f2d2a2" />
        </g>
        <g className="spin-reverse" opacity="0.22">
          <circle cx="120" cy="108" r="64" fill="none" stroke={tideInfo.color} strokeWidth="0.8" />
        </g>
      </svg>

      {/* Ambient drifting alchemy motes */}
      <div className="ambient-motes-layer" aria-hidden="true">
        {AMBIENT_MOTES.map((m, i) => (
          <span
            key={i}
            className="ambient-mote"
            style={{
              left: m.left,
              width: m.size,
              height: m.size,
              backgroundColor: tideInfo.color,
              animationDelay: m.delay,
              animationDuration: m.dur,
            }}
          />
        ))}
      </div>

      {/* Tap-to-distill ripples & floating +Dew text */}
      {tapEffects.map((fx) => (
        <div
          key={fx.id}
          className="tap-fx-anchor"
          style={{ left: fx.x, top: fx.y }}
          aria-hidden="true"
        >
          <span className="tap-ripple" style={{ borderColor: tideInfo.color }} />
          <span className="tap-float-text" style={{ color: tideInfo.color }}>
            +{fx.amount.toFixed(1)} Dew
          </span>
        </div>
      ))}

      <div className="stage-header">
        <div>
          <div className="game-title">Astral Conservatory</div>
          <span className="layer-badge">
            Layer {state.layer} {state.layer === 1 ? "First Glasshouse" : "Web-of-Alchemy"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span className="tide-pill" style={{ color: tideInfo.color }}>
            <AlchemyIcon name={tideInfo.icon} size={13} />
            {tideInfo.label}
          </span>
          <button
            type="button"
            className="mini-btn"
            onClick={toggleSound}
            title={muted ? "เปิดเสียง" : "ปิดเสียง"}
            aria-label={muted ? "เปิดเสียง" : "ปิดเสียง"}
          >
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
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
              แตะที่ขวดแก้วเพื่อกลั่น Dew เอง • ฟักภูตได้ในแท็บโฮมุนคูลัส
            </div>
          ) : (
            state.sprites.map((sp, idx) => {
              const def = SPRITE_DEFS.find((d) => d.id === sp.id);
              return (
                <div
                  key={sp.id}
                  className="sprite-portrait-chip sprite-bob"
                  style={{ animationDelay: `${idx * 0.45}s` }}
                >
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
