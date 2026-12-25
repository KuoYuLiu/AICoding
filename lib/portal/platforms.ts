import { APP_ORIGIN, LOGIC_ORIGIN, NIHONGO_ORIGIN, THINK_ORIGIN } from "@/lib/site";

/**
 * The AI 問思學院 platforms shown on the portal. They are independent and have no order: schools pick
 * whichever fit their courses (the user said so). The portal's hero, cards,
 * comparison table and footer are all drawn from this list, so a new platform is one more entry
 * here (plus its mark in components/askwise-marks.tsx and a picture in public/portal/).
 * Facts come from each platform's own site; keep them to what that site says.
 */

export type PlatformArt =
  | { kind: "image"; src: string; width: number; height: number; fit: "cover" | "contain"; background: string }
  | { kind: "code" };

export type CompareKey = "audience" | "subject" | "format" | "joining" | "time";

export type Platform = {
  id: string;
  href: string;
  /** Colour of its mark's symbol and its AI tag. */
  color: string;
  name: string;
  en: string;
  subtitle: string;
  body: string;
  stats: { value: string; label: string }[];
  tags: string[];
  art: PlatformArt;
  compare: Record<CompareKey, string>;
};

export const COMPARE_ROWS: { key: CompareKey; label: string }[] = [
  { key: "audience", label: "適合對象" },
  { key: "subject", label: "學什麼" },
  { key: "format", label: "學習方式" },
  { key: "joining", label: "怎麼開始" },
  { key: "time", label: "建議時數" },
];

export const PLATFORMS: Platform[] = [
  {
    id: "think",
    href: THINK_ORIGIN,
    color: "#2446E0",
    name: "思辨問思",
    en: "ThinkWise",
    subtitle: "AI 素養與倫理・think.ai-learning.com.tw",
    body: "「思考不外包 THINK QUEST」：用手機闖關打怪，在情境題裡練習不外包作業、查證 AI、保護個資與誠實引用，再到看穿偏見與深偽、提防 AI 詐騙，想清楚自己和 AI 在未來工作裡怎麼分工。",
    stats: [
      { value: "6", label: "章" },
      { value: "24", label: "關魔王" },
      { value: "240", label: "道情境題" },
    ],
    tags: ["自學模式", "對應 UNESCO 學生 AI 能力框架", "也能全班即時闖關"],
    art: { kind: "image", src: "/portal/think-scene.webp", width: 880, height: 586, fit: "cover", background: "#2b2a5e" },
    compare: {
      audience: "高中生與大一新生",
      subject: "AI 素養與 AI 倫理",
      format: "自己闖關，或跟著老師的場次全班一起",
      joining: "直接用自學模式；跟課時掃碼輸入場次代碼，只填暱稱",
      time: "一章約 50 分鐘",
    },
  },
  {
    id: "logic",
    href: LOGIC_ORIGIN,
    color: "#A86A0C",
    name: "邏輯問思",
    en: "LogicWise",
    subtitle: "邏輯思維・logic.ai-learning.com.tw",
    body: "「宜境・邏輯召喚師」：不用先會寫程式。學生帶著召喚獸夥伴在世界地圖上一章章闖關、打倒關主；同一段程式用積木、虛擬碼與 Python 並排，逐步執行看清楚電腦做了什麼。",
    stats: [
      { value: "9", label: "章主線" },
      { value: "8", label: "關一章" },
      { value: "14", label: "週走完" },
    ],
    tags: ["積木・虛擬碼・Python", "逐步執行", "教師後台"],
    art: { kind: "image", src: "/portal/logic-map.webp", width: 1000, height: 886, fit: "cover", background: "#100f26" },
    compare: {
      audience: "還沒學過程式的人",
      subject: "邏輯與計算思維",
      format: "和召喚獸夥伴一起闖關",
      joining: "直接開始冒險，進度存在這台裝置的瀏覽器",
      time: "一學期 14 週",
    },
  },
  {
    id: "coding",
    href: APP_ORIGIN,
    color: "#14865F",
    name: "程式問思",
    en: "CodeWise",
    subtitle: "程式設計・coding.ai-learning.com.tw",
    body: "學生在網頁上寫程式解題，AI 助理用提問引導、不給答案；作答結束後 AI 依五個面向評量思考過程，老師確認後公佈。支援作業、考試、自學模式與知識點學習地圖。",
    stats: [
      { value: "5", label: "種程式語言" },
      { value: "5", label: "個評量面向" },
      { value: "3", label: "種對話語言" },
    ],
    tags: ["Python・C・C++・Java・C#", "內建分級練習題庫", "考試與防弊"],
    art: { kind: "code" },
    compare: {
      audience: "修程式設計課的學生",
      subject: "寫程式解題",
      format: "寫作業、考試與自學練習",
      joining: "目前由老師開課，用 Google 帳號和課程代碼加入",
      time: "依課程安排",
    },
  },
  {
    id: "nihongo",
    href: NIHONGO_ORIGIN,
    color: "#7A4FB5",
    name: "日語問思",
    en: "NihongoWise",
    subtitle: "日語學習・nihongo.ai-learning.com.tw",
    body: "「達摩助教小達」：從五十音學起，依 JLPT 分級安排單字、文法、聽力與口說練習。每個單元分成學單字、找規則、聽對話、跟著說、小測驗五步；答錯時小達用提示陪學生找原因，不急著公布答案。目前開放五十音與 N5 第 1 單元，其他單元製作中。",
    stats: [
      { value: "5", label: "個小步驟一單元" },
      { value: "N5", label: "起依 JLPT 分級" },
      { value: "免費", label: "五十音入門" },
    ],
    tags: ["可重播、可放慢的示範發音", "錄音跟讀比對", "答錯的題目自動複習"],
    art: { kind: "image", src: "/portal/nihongo-daruma.webp", width: 1000, height: 862, fit: "cover", background: "#7a4fb5" },
    compare: {
      audience: "想從零開始學日語的人",
      subject: "日語，從五十音到 JLPT",
      format: "依自己的進度，一次一個小步驟",
      joining: "五十音免費開始學，Google 帳號登入",
      time: "依個人進度",
    },
  },
];
