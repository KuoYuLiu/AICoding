import { APP_ORIGIN, LOGIC_ORIGIN, THINK_ORIGIN } from "@/lib/site";

/**
 * The AI 問思學院 platforms shown on the portal, in learning-path order. The portal's hero, cards,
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
  stage: string;
  body: string;
  stats: { value: string; label: string }[];
  tags: string[];
  art: PlatformArt;
  compare: Record<CompareKey, string>;
};

export const COMPARE_ROWS: { key: CompareKey; label: string }[] = [
  { key: "audience", label: "適合對象" },
  { key: "subject", label: "學什麼" },
  { key: "format", label: "上課方式" },
  { key: "joining", label: "學生怎麼加入" },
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
    stage: "先學會和 AI 相處",
    body: "「思考不外包 THINK QUEST」：用手機闖關打怪，在情境題裡練習不外包作業、查證 AI、保護個資與誠實引用，再進一步看穿偏見與深偽、負責任地使用 AI。",
    stats: [
      { value: "4", label: "章" },
      { value: "16", label: "關魔王" },
      { value: "160", label: "道情境題" },
    ],
    tags: ["對應 UNESCO 學生 AI 能力框架", "掃碼加入，只填暱稱", "全班即時闖關"],
    art: { kind: "image", src: "/portal/think-scene.webp", width: 880, height: 586, fit: "cover", background: "#2b2a5e" },
    compare: {
      audience: "高中生與大一新生",
      subject: "AI 素養與 AI 倫理",
      format: "老師開場次，全班用手機闖關",
      joining: "掃碼輸入場次代碼，只填暱稱",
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
    stage: "再學會電腦怎麼想",
    body: "「宜境・邏輯召喚師」：不用先會寫程式。學生帶著召喚獸夥伴走遍世界地圖一關關闖關，同一段程式用積木、虛擬碼與 Python 並排，逐步執行看清楚電腦做了什麼。",
    stats: [
      { value: "9", label: "章主線" },
      { value: "8", label: "關一章" },
      { value: "14", label: "週走完" },
    ],
    tags: ["積木・虛擬碼・Python", "逐步執行", "教師後台"],
    art: {
      kind: "image",
      src: "/portal/logic-map.webp",
      width: 900,
      height: 792,
      fit: "contain",
      background: "radial-gradient(circle at 50% 45%, #3a5d9a 0%, #1a1d42 75%)",
    },
    compare: {
      audience: "還沒學過程式的學生",
      subject: "邏輯與計算思維",
      format: "學生與夥伴一起闖關",
      joining: "Google 帳號登入",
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
    stage: "最後自己寫出程式",
    body: "學生在網頁上寫程式解題，AI 助理用提問引導、不給答案；作答結束後 AI 依五個面向評量思考過程，老師確認後公佈。支援作業、考試、自學模式與知識點學習地圖。",
    stats: [
      { value: "5", label: "種程式語言" },
      { value: "5", label: "個評量面向" },
      { value: "3", label: "種對話語言" },
    ],
    tags: ["Python・C・C++・Java・C#", "內建分級練習題庫", "考試與防弊"],
    art: { kind: "code" },
    compare: {
      audience: "程式設計課的學生",
      subject: "寫程式解題",
      format: "作業、考試與自學",
      joining: "Google 帳號＋課程代碼",
      time: "依課程安排",
    },
  },
];
