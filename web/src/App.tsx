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
  tickGame,
  triggerRewardedAdMock,
} from "./engine/gameLogic";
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
          onFastForward={() => setState((prev) => tickGame(prev, 60))}
        />

        <TelemetryBar
          state={state}
          onOpenBreakdown={() => setShowBreakdown(true)}
          onWatchRewardedAd={() => setState((prev) => triggerRewardedAdMock(prev))}
        />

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
                state.layer < 2 ? "locked" : ""
              }`}
              onClick={() => setActiveTab("alembic")}
            >
              <FlaskConical size={15} />
              <span>{state.layer < 2 ? "🔒 เตากลั่น" : "เตากลั่น"}</span>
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
                          <span>
                            {def.symbol} {def.nameTh}
                          </span>
                          <span className="pill-tag">Lv.{lvl}</span>
                        </div>
                        <div className="card-sub">{def.description}</div>
                      </div>
                      <button
                        type="button"
                        className="primary-btn"
                        disabled={!canBuy}
                        onClick={() => setState((prev) => buyBotanicalUpgrade(prev, def.id))}
                      >
                        อัปเกรด ({cost} 💧)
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
                        <span className="res-label">
                          {RESOURCE_META[id].symbol} {RESOURCE_META[id].name}
                        </span>
                        <span className="res-value" style={{ color: RESOURCE_META[id].color }}>
                          {state.resources[id].toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="item-card highlight">
                    <div className="card-main">
                      <div className="card-title">♻ ท่อรีไซเคิลกากเวลา (Recycling Pipe)</div>
                      <div className="card-sub">
                        แปลง Paradox Residue เป็น ✨ Temporal Dust สำหรับฟักภูตจิ๋ว
                      </div>
                    </div>
                    <button
                      type="button"
                      className="primary-btn"
                      disabled={state.resources.residue < 1}
                      onClick={() => setState((prev) => recycleResidue(prev))}
                    >
                      รีไซเคิล
                    </button>
                  </div>

                  {ALCHEMY_RECIPES.map((recipe) => {
                    const inputText = Object.entries(recipe.inputs)
                      .map(([k, v]) => `${RESOURCE_META[k as ResourceId].symbol}${v}`)
                      .join(" + ");
                    const canCraft = Object.entries(recipe.inputs).every(
                      ([k, v]) => v !== undefined && state.resources[k as ResourceId] >= v
                    );
                    return (
                      <div key={recipe.id} className="item-card">
                        <div className="card-main">
                          <div className="card-title">
                            <span>{recipe.nameTh}</span>
                            <span className="pill-tag">+{recipe.residueGenerated}% กาก</span>
                          </div>
                          <div className="card-sub">
                            ใช้: {inputText} | {recipe.unlockNote}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="primary-btn"
                          disabled={!canCraft}
                          onClick={() => setState((prev) => runAlchemyReaction(prev, recipe.id))}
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
                      <div className="card-main">
                        <div className="card-title">
                          <span>{def.name}</span>
                          <span className="pill-tag">
                            {owned ? `Lv.${owned.level}` : "ยังไม่ฟัก"}
                          </span>
                        </div>
                        <div className="card-sub">{def.description}</div>
                        {owned && (
                          <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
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
                        className="primary-btn"
                        disabled={!canAfford}
                        onClick={() => setState((prev) => incubateOrLevelSprite(prev, def.id))}
                      >
                        {owned ? "อัปเกรด" : "ฟัก"} ({dewReq}💧
                        {dustReq > 0 ? ` + ${dustReq}✨` : ""})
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
                          <span>{unlocked ? entry.title : "🔒 บันทึกที่ถูกปิดผนึก"}</span>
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
                style={{
                  margin: "12px 0",
                  padding: "10px",
                  borderRadius: 10,
                  background: "rgba(92, 225, 230, 0.1)",
                  border: "1px solid rgba(92, 225, 230, 0.35)",
                  textAlign: "center",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "var(--cyan-aurora)",
                }}
              >
                +{offlineSummary.dew.toFixed(1)} 💧 Starlight Dew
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
