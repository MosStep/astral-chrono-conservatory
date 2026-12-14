import { useState } from "react";
import { TOPUP_OFFERS } from "../data/gameData";
import { TopUpOfferDef } from "../types/game";
import { AlchemyIcon } from "./AlchemyIcons";

export function TopUpShopTab() {
  const [selectedOffer, setSelectedOffer] = useState<TopUpOfferDef | null>(null);

  const starterAndMonthly = TOPUP_OFFERS.filter(
    (o) => o.category === "starter" || o.category === "monthly"
  );
  const featurePacks = TOPUP_OFFERS.filter((o) => o.category === "feature");
  const gemPacks = TOPUP_OFFERS.filter((o) => o.category === "gems");

  return (
    <>
      <div className="mock-banner">
        <strong>โหมดตัวอย่าง UI ร้านค้าเติมเกม (Mock Storefront Only)</strong>
        <br />
        หน้านี้แสดงแพ็กเกจตัวอย่างตามมาตรฐาน Standard F2P Top-up โดย{" "}
        <strong>ยังไม่ผูกผลเข้า Loop เกมและไม่มีการตัดเงินจริง</strong>
      </div>

      <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--brass-bright)", marginTop: 2 }}>
        แพ็กเกจเริ่มต้น & บัตรรายเดือน
      </div>
      {starterAndMonthly.map((offer) => (
        <div key={offer.id} className={`item-card ${offer.highlight ? "highlight" : ""}`}>
          <div className="card-main">
            <div className="card-title">
              <span>{offer.title}</span>
              {offer.badge && <span className="pill-tag gold">{offer.badge}</span>}
            </div>
            <div className="card-sub">{offer.subtitle}</div>
            <div className="card-sub" style={{ color: "#cbd5e1" }}>
              • {offer.contents.join(" | ")}
            </div>
          </div>
          <button type="button" className="primary-btn" onClick={() => setSelectedOffer(offer)}>
            ฿{offer.priceThb}
          </button>
        </div>
      ))}

      <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--brass-bright)", marginTop: 4 }}>
        ปลดล็อกฟีเจอร์ & ตัวช่วยประหยัดเวลา
      </div>
      {featurePacks.map((offer) => (
        <div key={offer.id} className="item-card">
          <div className="card-main">
            <div className="card-title">
              <span>{offer.title}</span>
              {offer.badge && <span className="pill-tag">{offer.badge}</span>}
            </div>
            <div className="card-sub">{offer.subtitle}</div>
            <div className="card-sub" style={{ color: "#cbd5e1" }}>
              • {offer.contents.join(" | ")}
            </div>
          </div>
          <button type="button" className="primary-btn" onClick={() => setSelectedOffer(offer)}>
            ฿{offer.priceThb}
          </button>
        </div>
      ))}

      <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--brass-bright)", marginTop: 4 }}>
        เติมสกุลเงินพรีเมียม (Chrono-Gems)
      </div>
      <div className="gems-grid">
        {gemPacks.map((offer) => (
          <div key={offer.id} className="gem-card">
            <div>
              <div className="card-title" style={{ fontSize: 12 }}>
                <AlchemyIcon name="gem" size={14} />
                <span>{offer.title}</span>
              </div>
              <div className="card-sub" style={{ fontSize: 10.5 }}>
                {offer.subtitle}
              </div>
              {offer.badge && (
                <span className="pill-tag gold" style={{ display: "inline-block", marginTop: 4 }}>
                  {offer.badge}
                </span>
              )}
            </div>
            <button
              type="button"
              className="primary-btn"
              style={{ width: "100%" }}
              onClick={() => setSelectedOffer(offer)}
            >
              ฿{offer.priceThb.toLocaleString()}
            </button>
          </div>
        ))}
      </div>

      {selectedOffer && (
        <div className="modal-backdrop" onClick={() => setSelectedOffer(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="card-title" style={{ fontSize: 15, color: "var(--brass-bright)" }}>
              ตัวอย่างรายละเอียดแพ็กเกจ (Mock Preview)
            </div>
            <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700 }}>{selectedOffer.title}</div>
            <div className="card-sub">{selectedOffer.subtitle}</div>
            <ul style={{ margin: "10px 0", paddingLeft: 18, fontSize: 12, lineHeight: 1.55 }}>
              {selectedOffer.contents.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="mock-banner" style={{ marginBottom: 10 }}>
              ราคาแสดงผล: <strong>฿{selectedOffer.priceThb.toLocaleString()}</strong> —
              นี่คือหน้าต่างตรวจสอบ UI เท่านั้น ยังไม่เชื่อมต่อระบบชำระเงินและไม่ส่งค่าเข้าเกมจริง
            </div>
            <button
              type="button"
              className="primary-btn"
              style={{ width: "100%" }}
              onClick={() => setSelectedOffer(null)}
            >
              ปิดหน้าต่างตัวอย่าง
            </button>
          </div>
        </div>
      )}
    </>
  );
}
