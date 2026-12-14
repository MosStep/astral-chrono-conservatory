import {
  AlchemyRecipeDef,
  BotanicalUpgradeDef,
  ResourceId,
  SpriteDef,
  TopUpOfferDef,
} from "../types/game";

export const RESOURCE_META: Record<
  ResourceId,
  { name: string; shortLabel: string; tier: 1 | 2 | 3; color: string }
> = {
  dew: { name: "Starlight Dew", shortLabel: "Dew", tier: 1, color: "#78c4c2" },
  lunarHerb: { name: "Lunar Herb", shortLabel: "Lunar", tier: 1, color: "#b8c9f0" },
  solarMoss: { name: "Solar Moss", shortLabel: "Solar", tier: 1, color: "#deb068" },
  starAshRoot: { name: "Star-Ash Root", shortLabel: "Root", tier: 1, color: "#98c4a4" },
  mercury: { name: "Astral Mercury", shortLabel: "Mercury", tier: 2, color: "#96b8e8" },
  sulfur: { name: "Nebula Sulfur", shortLabel: "Sulfur", tier: 2, color: "#deb068" },
  chronoSalt: { name: "Chrono-Salt", shortLabel: "Salt", tier: 2, color: "#dfd3eb" },
  mist: { name: "Quicksilver Mist", shortLabel: "Mist", tier: 2, color: "#b6c3d9" },
  quartz: { name: "Prism Quartz", shortLabel: "Quartz", tier: 2, color: "#cf96d9" },
  obsidian: { name: "Eclipse Obsidian", shortLabel: "Obsidian", tier: 2, color: "#a690d4" },
  residue: { name: "Paradox Residue", shortLabel: "Slag", tier: 3, color: "#c87ea6" },
  temporalDust: { name: "Temporal Dust", shortLabel: "Dust", tier: 3, color: "#d6b482" },
};

export const BOTANICAL_DEFS: BotanicalUpgradeDef[] = [
  {
    id: "dew",
    nameTh: "ท่อดักน้ำค้างดวงดาว",
    nameEn: "Starlight Dew Collector",
    baseCost: 10,
    costGrowth: 1.15,
    basePerSec: 2.2,
    description: "ตัวทำละลายพื้นฐานของทุกสูตรแปรธาตุ",
  },
  {
    id: "lunarHerb",
    nameTh: "แปลงสมุนไพรแสงจันทร์",
    nameEn: "Lunar Herb Bed",
    baseCost: 35,
    costGrowth: 1.16,
    basePerSec: 1.4,
    favoredTide: "dawn",
    description: "เติบโตเด่นในช่วง Dawn (+40% ผลผลิต)",
  },
  {
    id: "solarMoss",
    nameTh: "โดมมอสสุริยัน",
    nameEn: "Solar Moss Dome",
    baseCost: 90,
    costGrowth: 1.16,
    basePerSec: 1.1,
    favoredTide: "zenith",
    description: "ดูดซับพลังช่วง Zenith (+40% ผลผลิต)",
  },
  {
    id: "starAshRoot",
    nameTh: "รากเถ้าดาราในดินแก้ว",
    nameEn: "Star-Ash Root Planter",
    baseCost: 220,
    costGrowth: 1.17,
    basePerSec: 0.9,
    favoredTide: "eclipse",
    description: "สะสมแร่ธาตุใต้ดินแก้ว เด่นช่วง Eclipse (+40%)",
  },
];

export const ALCHEMY_RECIPES: AlchemyRecipeDef[] = [
  {
    id: "distill_mercury",
    nameTh: "กลั่นปรอทดารา (☿)",
    outputId: "mercury",
    outputAmount: 2,
    inputs: { dew: 40, lunarHerb: 15 },
    polarity: "lunar",
    residueGenerated: 4,
    unlockNote: "ขั้ว Lunar — นำคลื่นเวลา",
  },
  {
    id: "calcine_sulfur",
    nameTh: "เผาสกัดกำมะถันเนบิวลา (🜍)",
    outputId: "sulfur",
    outputAmount: 2,
    inputs: { dew: 30, solarMoss: 14 },
    polarity: "solar",
    residueGenerated: 5,
    unlockNote: "ขั้ว Solar — พลังงานความร้อน",
  },
  {
    id: "crystallize_salt",
    nameTh: "ตกผลึกเกลือกาลเวลา (🜔)",
    outputId: "chronoSalt",
    outputAmount: 2,
    inputs: { dew: 45, solarMoss: 10, starAshRoot: 8 },
    polarity: "cross",
    residueGenerated: 10,
    unlockNote: "ผสมข้ามขั้ว — ได้กากเวลาสูงขึ้น",
  },
  {
    id: "vaporize_mist",
    nameTh: "ระเหยไอเงินเหลว",
    outputId: "mist",
    outputAmount: 2,
    inputs: { dew: 55, mercury: 2 },
    polarity: "lunar",
    residueGenerated: 5,
    unlockNote: "เสริมแรงดันท่อแก้ว",
  },
  {
    id: "press_quartz",
    nameTh: "อัดผลึกควอตซ์ปริซึม",
    outputId: "quartz",
    outputAmount: 2,
    inputs: { starAshRoot: 12, chronoSalt: 2 },
    polarity: "cross",
    residueGenerated: 9,
    unlockNote: "โครงสร้างขวดแก้วระดับกลาง",
  },
  {
    id: "condense_obsidian",
    nameTh: "กลั่นออบซิเดียนสุริยุปราคา",
    outputId: "obsidian",
    outputAmount: 2,
    inputs: { lunarHerb: 18, sulfur: 2, residue: 8 },
    polarity: "cross",
    residueGenerated: 6,
    unlockNote: "สกัดจากกากเวลาและกำมะถัน",
  },
];

export const SPRITE_DEFS: SpriteDef[] = [
  {
    id: "dewFox",
    name: "Dew-Fox",
    nameTh: "จิ้งจอกน้ำค้าง",
    imagePath: "./assets/sprite_dew_fox.jpg",
    role: "harvester",
    preferredStation: "greenhouse",
    dustCost: 0,
    dewCost: 65,
    bonusPerLevel: 0.25,
    description: "เร่งการกลั่นน้ำค้างและสมุนไพรในเรือนกระจก (+25%/Lv)",
  },
  {
    id: "sunMantis",
    name: "Sun-Mantis",
    nameTh: "ตั๊กแตนสุริยัน",
    imagePath: "./assets/sprite_sun_mantis.jpg",
    role: "harvester",
    preferredStation: "greenhouse",
    dustCost: 5,
    dewCost: 140,
    bonusPerLevel: 0.30,
    description: "ดึงแสงช่วง Zenith มาเพิ่มผลผลิต Tier 1 (+30%/Lv)",
  },
  {
    id: "slagBeetle",
    name: "Slag-Beetle",
    nameTh: "ด้วงกินกากเวลา",
    imagePath: "./assets/sprite_slag_beetle.jpg",
    role: "refinery",
    preferredStation: "recycler",
    dustCost: 8,
    dewCost: 180,
    bonusPerLevel: 0.35,
    description: "ดูด Paradox Residue แปลงเป็น Temporal Dust อัตโนมัติ",
  },
  {
    id: "mercuryMoth",
    name: "Mercury-Moth",
    nameTh: "ผีเสื้อปรอท",
    imagePath: "./assets/sprite_mercury_moth.jpg",
    role: "chrono",
    preferredStation: "alembic",
    dustCost: 14,
    dewCost: 260,
    bonusPerLevel: 0.28,
    description: "เสริมความเสถียรให้เตากลั่นและลดการสูญเสีย (Layer 2)",
  },
];

export const SHADOW_CODEX_CLUES = [
  {
    id: "mirageCat",
    title: "17. Mirage-Cat (เงาลึกลับ)",
    prophecy:
      "\"ฉันสาบานว่าเห็นมันวิ่งผ่านหน้าเตาตอนปรอทย้อนกลับสามครั้งติด... หยดน้ำค้างลงไปสิ เผื่อเงาของเธอจะยอมอยู่นิ่งๆ เสียบ้าง\"",
  },
  {
    id: "ouroborosNewt",
    title: "18. Ouroboros-Newt (เงาลึกลับ)",
    prophecy:
      "\"คืนที่ฟ้าดับ ขี้เถ้าเวลาล้นจนท่วมข้อเท้า อย่าจุดไฟเลย... มันเย็นเกินกว่าจะเริ่มใหม่แล้ว ให้มันกินซากของตัวเองไปเถอะ\"",
  },
];

export interface LoreEntryDef {
  id: string;
  title: string;
  unlockRequirementText: string;
  body: string;
}

export const LORE_ENTRIES: LoreEntryDef[] = [
  {
    id: "opening_echo",
    title: "รอยนิ้วมือบนหน้าปัดนาฬิกา",
    unlockRequirementText: "ปลดล็อกตั้งแต่เริ่มต้น",
    body: "ใต้ฝุ่นสีเทาบนกระจกนาฬิกามีรอยนิ้วมือเล็กๆ ที่เพิ่งจางหายไปก่อนคุณเปิดประตูเข้ามาไม่กี่วินาที เสียงจากนาฬิกาทรายร้าวกระซิบว่า: 'อย่าเพิ่งแตะขวดปรอทใบนั้น... มันยังจำอุณหภูมิของมือครั้งก่อนได้อยู่'",
  },
  {
    id: "coffee_rings",
    title: "คราบแก้วกาแฟบนโต๊ะบันทึก",
    unlockRequirementText: "สะสม Starlight Dew ครบ 150",
    body: "บนโต๊ะไม้สักมีรอยคราบกาแฟจากแก้วใบเดียวกันวางซ้อนทับกันนับร้อยวง—ทุกวงเก่าต่างยุคกัน แต่ทุกวงวางอยู่ที่มุมขวาบนของสมุดบันทึกด้วยองศาเดียวกันเป๊ะ",
  },
  {
    id: "pocket_watches",
    title: "เศษนาฬิกาพกในดินแก้ว",
    unlockRequirementText: "ปลดล็อกชั้นที่ 2 (Web-of-Alchemy)",
    body: "ใต้ราก Star-Ash Root คุณขุดพบเฟืองนาฬิกาพกที่หน้าปัดร้าวหยุดตรงเวลาเดียวกันหมด ด้านหลังสลักอักษรย่อเดียวกันแต่จางต่างระดับเหมือนถูกฝังไว้ต่างช่วงเวลา",
  },
  {
    id: "residue_whisper",
    title: "ขี้เถ้าสีม่วงในท่อแก้ว",
    unlockRequirementText: "รีไซเคิล Paradox Residue ครั้งแรก",
    body: "เมื่อส่งกากเวลาเข้าเตารีไซเคิล เศษควันสีม่วงดำไม่ได้ส่งกลิ่นไหม้ แต่ส่งเสียงกระซิบแผ่วเบาขาดท่อน... 'คราวนี้อย่าลืมปิดวาล์ว' ก่อนจะกลายเป็นละอองทอง",
  },
];

export const TOPUP_OFFERS: TopUpOfferDef[] = [
  {
    id: "starter_awakening",
    category: "starter",
    title: "Alchemist's Awakening Bundle",
    subtitle: "แพ็กเริ่มต้นนักแปรธาตุ (จำกัด 1 ครั้งต่อบัญชี)",
    priceThb: 35,
    badge: "คุ้มค่า 500%",
    highlight: true,
    contents: [
      "300 Chrono-Gems",
      "สกิน Dew-Fox ลายสุริยุปราคา",
      "120 Temporal Dust (ตัวอย่าง)",
    ],
  },
  {
    id: "monthly_astral_pass",
    category: "monthly",
    title: "Astral Observatory Pass (30 วัน)",
    subtitle: "บัตรรายเดือนหอดูดาว — รับโบนัสทุกวันตลอดเดือน",
    priceThb: 179,
    badge: "ยอดนิยม",
    highlight: true,
    contents: [
      "รับทันที 300 Chrono-Gems + วันละ 100 Gems (รวม 3,300)",
      "กรอบหน้าปัดนาฬิกาสี Rose-Gold Art Nouveau",
      "ปลดล็อก Log บันทึกสถิติย้อนหลัง 30 วัน",
    ],
  },
  {
    id: "feature_ad_free",
    category: "feature",
    title: "Ad-Free Sanctuary Pack",
    subtitle: "ปลดล็อกโฆษณาถาวร — รับรางวัล Rewarded Boost ได้ทันที",
    priceThb: 299,
    badge: "ถาวร",
    contents: [
      "กดรับ x1.5 Time-Warp ได้เลยโดยไม่ต้องดูวิดีโอ",
      "คงเพดานสมดุล 3 ครั้ง/วันเท่าผู้เล่นสายฟรี",
    ],
  },
  {
    id: "feature_chamber_slot",
    category: "feature",
    title: "Extra Athanor Incubation Slot",
    subtitle: "ขยายช่องครรภ์แก้วฟักโฮมุนคูลัส +1 ช่องถาวร",
    priceThb: 149,
    contents: [
      "ฟักโฮมุนคูลัสพร้อมกันเพิ่ม 1 ช่อง",
      "ขยายเวลาเก็บผลผลิตออฟไลน์เป็น 72 ชั่วโมง",
    ],
  },
  {
    id: "gems_60",
    category: "gems",
    title: "60 Chrono-Gems",
    subtitle: "ถุงผลึกเริ่มต้น",
    priceThb: 35,
    badge: "ครั้งแรก x2",
    contents: ["60 Chrono-Gems (+60 โบนัสครั้งแรก)"],
  },
  {
    id: "gems_300",
    category: "gems",
    title: "300 Chrono-Gems",
    subtitle: "ขวดแก้วปรอทเล็ก",
    priceThb: 179,
    badge: "ครั้งแรก x2",
    contents: ["300 Chrono-Gems (+300 โบนัสครั้งแรก)"],
  },
  {
    id: "gems_980",
    category: "gems",
    title: "980 Chrono-Gems",
    subtitle: "โถแก้วดาราศาสตร์",
    priceThb: 549,
    badge: "ครั้งแรก x2",
    contents: ["980 Chrono-Gems (+980 โบนัสครั้งแรก)"],
  },
  {
    id: "gems_1980",
    category: "gems",
    title: "1,980 Chrono-Gems",
    subtitle: "หีบผลึกอีเทอร์",
    priceThb: 1090,
    badge: "ครั้งแรก x2",
    contents: ["1,980 Chrono-Gems (+1,980 โบนัสครั้งแรก)"],
  },
  {
    id: "gems_3280",
    category: "gems",
    title: "3,280 Chrono-Gems",
    subtitle: "คลังศิลานักปราชญ์",
    priceThb: 1790,
    badge: "ครั้งแรก x2",
    contents: ["3,280 Chrono-Gems (+3,280 โบนัสครั้งแรก)"],
  },
  {
    id: "gems_6480",
    category: "gems",
    title: "6,480 Chrono-Gems",
    subtitle: "หอดูดาวนิรันดร์",
    priceThb: 3500,
    badge: "ครั้งแรก x2",
    contents: ["6,480 Chrono-Gems (+6,480 โบนัสครั้งแรก)"],
  },
];
