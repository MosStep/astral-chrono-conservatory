import { useEffect, useRef, useState } from "react";
import { BookOpen, FlaskConical, RotateCcw, ShoppingBag, Sparkles, Sprout } from "lucide-react";
import {
  ALCHEMY_RECIPES,
  BOTANICAL_DEFS,
  LORE_ENTRIES,
  RESOURCE_META,
  SHADOW_CODEX_CLUES,
  SPRITE_DEFS,
} from "./data/gameData";
import {
  assignSprite,
  buyBotanicalUpgrade,
  getUpgradeCost,
  incubateOrLevelSprite,
  recycleResidue,
  runAlchemyReaction,
  tapConservatory,
  tickGame,
  triggerRewardedAdMock,
} from "./engine/gameLogic";
import {
  playAlchemyBubble,
  playHatchFanfare,
  playUpgradeChime,
} from "./engine/sfx";
import {
  clearSavedGameState,
  loadGameState,
  saveGameState,
} from "./engine/storage";
import { GameState, ResourceId, StationId, TabId } from "./types/game";
import { ConservatoryStage } from "./components/ConservatoryStage";
import { TelemetryBar } from "./components/TelemetryBar";
import { TopUpShopTab } from "./components/TopUpShopTab";
import { BreakdownModal } from "./components/BreakdownModal";
import { AlchemyIcon } from "./components/AlchemyIcons";

const HEXAD_IDS: ResourceId[] = [
  "mercury",
  "sulfur",
  "chronoSalt",
  "mist",
  "quartz",
  "obsidian",
];

export function App() {
  const initialLoad = useRef(loadGameState());
  const [state, setState] = useState<GameState>(() => initialLoad.current.state);
  const stateRef = useRef(state);
  stateRef.current = state;

  const [activeTab, setActiveTab] = useState<TabId>("greenhouse");
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setActionToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setActionToast(null), 1800);
  };
  const [offlineSummary, setOfflineSummary] = useState<{
    seconds: number;
    dew: number;
  } | null>(() =>
    initialLoad.current.offlineSecondsApplied > 0
      ? {
          seconds: initialLoad.current.offlineSecondsApplied,
          dew: initialLoad.current.offlineDewGained,
        }
      : null
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => tickGame(prev, 0.25));
    }, 250);

    const saveTimer = window.setInterval(() => {
      saveGameState(stateRef.current);
    }, 3000);

    const handleVisibilityOrHide = () => {
      if (document.visibilityState === "hidden") {
        saveGameState(stateRef.current);
      } else if (document.visibilityState === "visible") {
        const res = loadGameState();
        setState(res.state);
        if (res.offlineSecondsApplied >= 15) {
          setOfflineSummary({
            seconds: res.offlineSecondsApplied,
            dew: res.offlineDewGained,
          });
        }
      }
    };

    const handlePageHide = () => saveGameState(stateRef.current);

    document.addEventListener("visibilitychange", handleVisibilityOrHide);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(saveTimer);
      document.removeEventListener("visibilitychange", handleVisibilityOrHide);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, []);

  return (
    <main className="app-viewport">
      <div className="phone-frame">
        <ConservatoryStage
          state={state}
          onFastForward={() => {
            setState((prev) => tickGame(prev, 60));
            showToast("เร่งเวลา +60 วินาที");
          }}
          onTapStage={() => {
            const { gainedDew } = tapConservatory(state);
            setState((prev) => tapConservatory(prev).state);
            return gainedDew;
          }}
        />

        <TelemetryBar
          state={state}
          onOpenBreakdown={() => setShowBreakdown(true)}
          onWatchRewardedAd={() => {
            setState((prev) => triggerRewardedAdMock(prev));
            playUpgradeChime();
            showToast("เปิดใช้ Time-Warp x1.5 แล้ว");
          }}
        />

        {actionToast && (
          <div className="action-toast" role="status">
            {actionToast}
          </div>
        )}

        <section className="deck-panel">
          <nav className="tab-bar" aria-label="Conservatory Control Tabs">
            <button
              type="button"
              className={`tab-btn ${activeTab === "greenhouse" ? "active" : ""}`}
              onClick={() => setActiveTab("greenhouse")}
            >
              <Sprout size={15} />
              <span>เรือนกระจก</span>
            </button>

            <button
              type="button"
              className={`tab-btn ${activeTab === "alembic" ? "active" : ""} ${
                state.layer < 2 ? "locked" : "unlocked-glow"
              }`}
              onClick={() => setActiveTab("alembic")}
            >
              <FlaskConical size={15} />
              <span className="res-label-row">
                {state.layer < 2 && <AlchemyIcon name="lock" size={10} />}
                เตากลั่น
              </span>
            </button>

            <button
              type="button"
              className={`tab-btn ${activeTab === "homunculi" ? "active" : ""}`}
              onClick={() => setActiveTab("homunculi")}
            >
              <Sparkles size={15} />
              <span>โฮมุนคูลัส</span>
            </button>

            <button
              type="button"
              className={`tab-btn ${activeTab === "codex" ? "active" : ""}`}
              onClick={() => setActiveTab("codex")}
            >
              <BookOpen size={15} />
              <span>คัมภีร์</span>
            </button>

            <button
              type="button"
              className={`tab-btn ${activeTab === "shop" ? "active" : ""}`}
              onClick={() => setActiveTab("shop")}
            >
              <ShoppingBag size={15} />
              <span>ร้านค้า</span>
            </button>
          </nav>

          <div className="deck-scroll">
            {activeTab === "greenhouse" && (
              <>
                {BOTANICAL_DEFS.map((def) => {
                  const lvl = state.botanicalLevels[def.id];
                  const cost = getUpgradeCost(def.baseCost, def.costGrowth, lvl);
                  const canBuy = state.resources.dew >= cost;
                  return (
                    <div key={def.id} className="item-card">
                      <div className="card-main">
                        <div className="card-title">
                          <AlchemyIcon name={def.id} size={16} />
                          <span>{def.nameTh}</span>
                          <span className="pill-tag">Lv.{lvl}</span>
                        </div>
                        <div className="card-sub">{def.description}</div>
                      </div>
                      <button
                        type="button"
                        className="primary-btn btn-icon-row"
                        disabled={!canBuy}
                        onClick={() => {
                          setState((prev) => buyBotanicalUpgrade(prev, def.id));
                          playUpgradeChime();
                          showToast(`อัปเกรด ${def.nameTh} เป็น Lv.${lvl + 1}`);
                        }}
                      >
                        <span>อัปเกรด ({cost}</span>
                        <AlchemyIcon name="dew" size={12} />
                        <span>)</span>
                      </button>
                    </div>
                  );
                })}
              </>
            )}

            {activeTab === "alembic" &&
              (state.layer < 2 ? (
                <div className="mock-banner">
                  <strong>ยังไม่ปลดล็อกเตากลั่น Hexad (Layer 2)</strong>
                  <br />
                  สะสม <strong>Starlight Dew</strong> ครบ <strong>240</strong> เพื่อเปิดระบบธาตุทั้ง 6 และ
                  การรีไซเคิลกากเวลา (ตอนนี้สะสมแล้ว {Math.floor(state.totalDewEarned)} / 240 —
                  หรือกดปุ่ม <code>+60s</code> ด้านบนขวาเพื่อเร่งทดสอบได้ทันที)
                </div>
              ) : (
                <>
                  <div className="resource-strip" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                    {HEXAD_IDS.map((id) => (
                      <div key={id} className="res-pill">
                        <span className="res-label-row">
                          <AlchemyIcon name={id} size={12} /> {RESOURCE_META[id].shortLabel}
                        </span>
                        <span className="res-value" style={{ color: RESOURCE_META[id].color }}>
                          {state.resources[id].toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="item-card highlight">
                    <div className="card-main">
                      <div className="card-title">
                        <AlchemyIcon name="recycle" size={15} />
                        <span>ท่อรีไซเคิลกากเวลา (Recycling Pipe)</span>
                      </div>
                      <div className="card-sub res-label-row" style={{ justifyContent: "flex-start" }}>
                        <span>แปลง Paradox Residue เป็น</span>
                        <AlchemyIcon name="temporalDust" size={12} />
                        <span>Temporal Dust สำหรับฟักภูตจิ๋ว</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="primary-btn"
                      disabled={state.resources.residue < 1}
                      onClick={() => {
                        setState((prev) => recycleResidue(prev));
                        playAlchemyBubble();
                        showToast("รีไซเคิลกากเวลาเป็น Temporal Dust แล้ว");
                      }}
                    >
                      รีไซเคิล
                    </button>
                  </div>

                  {ALCHEMY_RECIPES.map((recipe) => {
                    const inputEntries = Object.entries(recipe.inputs).filter(
                      ([, v]) => v !== undefined
                    ) as [ResourceId, number][];
                    const canCraft = inputEntries.every(
                      ([k, v]) => state.resources[k] >= v
                    );
                    return (
                      <div key={recipe.id} className="item-card">
                        <div className="card-main">
                          <div className="card-title">
                            <AlchemyIcon name={recipe.outputId} size={15} />
                            <span>{recipe.nameTh}</span>
                            <span className="pill-tag">+{recipe.residueGenerated}% กาก</span>
                          </div>
                          <div className="card-sub recipe-inputs-row">
                            <span>ใช้:</span>
                            {inputEntries.map(([k, v]) => (
                              <span key={k} className="recipe-chip">
                                <AlchemyIcon name={k} size={11} />
                                {v}
                              </span>
                            ))}
                            <span>| {recipe.unlockNote}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="primary-btn"
                          disabled={!canCraft}
                          onClick={() => {
                            setState((prev) => runAlchemyReaction(prev, recipe.id));
                            playAlchemyBubble();
                            showToast(`กลั่น ${recipe.nameTh} สำเร็จ`);
                          }}
                        >
                          กลั่น +{recipe.outputAmount}
                        </button>
                      </div>
                    );
                  })}
                </>
              ))}

            {activeTab === "homunculi" && (
              <>
                {SPRITE_DEFS.map((def) => {
                  const owned = state.sprites.find((s) => s.id === def.id);
                  const scale = owned ? Math.pow(1.45, owned.level) : 1;
                  const dewReq = Math.floor(def.dewCost * scale);
                  const dustReq = Math.floor(def.dustCost * scale);
                  const canAfford =
                    state.resources.dew >= dewReq && state.resources.temporalDust >= dustReq;

                  return (
                    <div key={def.id} className="item-card">
                      <img
                        src={def.imagePath}
                        alt={def.name}
                        className="sprite-card-art"
                      />
                      <div className="card-main">
                        <div className="card-title">
                          <span>{def.name}</span>
                          <span className="pill-tag">
                            {owned ? `Lv.${owned.level}` : "ยังไม่ฟัก"}
                          </span>
                        </div>
                        <div className="card-sub">{def.description}</div>
                        {owned && (
                          <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                            {(["greenhouse", "alembic", "recycler"] as StationId[]).map((st) => (
                              <button
                                key={st}
                                type="button"
                                className={`mini-btn ${
                                  owned.assignedTo === st ? "active-boost" : ""
                                }`}
                                onClick={() =>
                                  setState((prev) => assignSprite(prev, def.id, st))
                                }
                              >
                                {st === "greenhouse"
                                  ? "เรือนกระจก"
                                  : st === "alembic"
                                    ? "เตากลั่น"
                                    : "รีไซเคิล"}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="primary-btn btn-icon-row"
                        disabled={!canAfford}
                        onClick={() => {
                          setState((prev) => incubateOrLevelSprite(prev, def.id));
                          playHatchFanfare();
                          showToast(owned ? `อัปเกรด ${def.name} สำเร็จ` : `ฟัก ${def.name} สำเร็จ!`);
                        }}
                      >
                        <span>{owned ? "อัปเกรด" : "ฟัก"} ({dewReq}</span>
                        <AlchemyIcon name="dew" size={12} />
                        {dustReq > 0 && (
                          <>
                            <span>+{dustReq}</span>
                            <AlchemyIcon name="temporalDust" size={12} />
                          </>
                        )}
                        <span>)</span>
                      </button>
                    </div>
                  );
                })}

                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: "var(--violet-astral)",
                    marginTop: 4,
                  }}
                >
                  Shadow Codex (ภูตลับที่ยังไม่เปิดเผย)
                </div>
                {SHADOW_CODEX_CLUES.map((clue) => (
                  <div key={clue.id} className="item-card" style={{ opacity: 0.8 }}>
                    <div className="card-main">
                      <div className="card-title">{clue.title}</div>
                      <div className="card-sub" style={{ fontStyle: "italic" }}>
                        {clue.prophecy}
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}

            {activeTab === "codex" && (
              <>
                <div className="item-card highlight sovereign-teaser-card">
                  <img
                    src="./assets/avatar_aurelia_9x16.jpg"
                    alt="Aurelia, Keeper of Dawn"
                    className="sovereign-thumb"
                  />
                  <div className="card-main">
                    <div className="card-title">
                      <span>บันทึกอวตารที่ I: Aurelia, Keeper of Dawn</span>
                      <span className="pill-tag gold">Layer 4</span>
                    </div>
                    <div className="card-sub" style={{ fontStyle: "italic" }}>
                      “อย่ามองเศษดำๆ พวกนั้น เติมไฟลงไปเดี๋ยวมันก็สว่างเอง... ฉันไม่ได้กลัวความมืด แค่ไม่ชอบตอนห้องมันเงียบ”
                    </div>
                  </div>
                </div>

                {LORE_ENTRIES.map((entry) => {
                  const unlocked = state.unlockedLoreIds.includes(entry.id);
                  return (
                    <div
                      key={entry.id}
                      className={`item-card ${unlocked ? "highlight" : ""}`}
                      style={{ opacity: unlocked ? 1 : 0.6 }}
                    >
                      <div className="card-main">
                        <div className="card-title">
                          {!unlocked && <AlchemyIcon name="lock" size={14} />}
                          <span>{unlocked ? entry.title : "บันทึกที่ถูกปิดผนึก"}</span>
                        </div>
                        <div className="card-sub">
                          {unlocked ? entry.body : `เงื่อนไข: ${entry.unlockRequirementText}`}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="item-card" style={{ marginTop: 6 }}>
                  <div className="card-main">
                    <div className="card-title">บันทึกอัตโนมัติ (Auto-Save)</div>
                    <div className="card-sub">
                      ระบบบันทึกความคืบหน้าลงเครื่องอัตโนมัติและคำนวณผลผลิตออฟไลน์สูงสุด 24 ชม.
                    </div>
                  </div>
                  {!confirmReset ? (
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => setConfirmReset(true)}
                    >
                      <RotateCcw size={13} />
                      รีเซ็ตเซฟ
                    </button>
                  ) : (
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={() => {
                          const fresh = clearSavedGameState();
                          setState(fresh);
                          setConfirmReset(false);
                        }}
                      >
                        ยืนยันลบ
                      </button>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={() => setConfirmReset(false)}
                      >
                        ยกเลิก
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {activeTab === "shop" && <TopUpShopTab />}
          </div>
        </section>

        {showBreakdown && (
          <BreakdownModal state={state} onClose={() => setShowBreakdown(false)} />
        )}

        {offlineSummary && (
          <div className="modal-backdrop" onClick={() => setOfflineSummary(null)}>
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="card-title" style={{ fontSize: 15, color: "var(--brass-bright)" }}>
                ยินดีต้อนรับกลับสู่หอดูดาว
              </div>
              <div className="card-sub" style={{ marginTop: 6, fontSize: 12 }}>
                ระหว่างที่คุณไม่อยู่ ({Math.floor(offlineSummary.seconds / 60)} นาที{" "}
                {Math.floor(offlineSummary.seconds % 60)} วินาที) เตาแปรธาตุยังคงทำงานต่อเนื่อง:
              </div>
              <div
                className="res-label-row"
                style={{
                  margin: "12px 0",
                  padding: "10px",
                  borderRadius: 10,
                  background: "rgba(92, 225, 230, 0.1)",
                  border: "1px solid rgba(92, 225, 230, 0.35)",
                  justifyContent: "center",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "var(--cyan-aurora)",
                }}
              >
                <span>+{offlineSummary.dew.toFixed(1)}</span>
                <AlchemyIcon name="dew" size={15} />
                <span>Starlight Dew</span>
              </div>
              <button
                type="button"
                className="primary-btn"
                style={{ width: "100%" }}
                onClick={() => setOfflineSummary(null)}
              >
                เก็บผลผลิตและเล่นต่อ
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default App;
