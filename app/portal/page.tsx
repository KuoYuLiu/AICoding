import type { Metadata } from "next";
import { Noto_Sans_TC, Noto_Serif_TC, Nunito } from "next/font/google";
import { PortalPage } from "@/components/portal/portal-page";
import { PORTAL_ORIGIN } from "@/lib/site";

const sans = Noto_Sans_TC({ weight: ["400", "500", "700", "900"], variable: "--font-askwise-sans", preload: false });
const serif = Noto_Serif_TC({ weight: ["900"], variable: "--font-askwise-serif", preload: false });
const latin = Nunito({ weight: ["800", "900"], subsets: ["latin"], variable: "--font-askwise-latin" });

export const metadata: Metadata = {
  title: "AI 問思學院 AskWise｜用提問陪你學會的 AI 學習平台",
  description: "卡住時 AI 先問你、給提示，陪你自己想出來，而不是直接給答案；也能由老師搭配課程使用。旗下平台：思辨問思（AI 素養與倫理）、邏輯問思（邏輯思維）、程式問思（程式設計）、日語問思（日語學習）。",
  icons: { icon: "/askwise-icon.svg" },
  alternates: { canonical: `${PORTAL_ORIGIN}/` },
};

/** Shown at ai-learning.com.tw/ (proxy.ts rewrites the root domain's home page here). */
export default function Portal() {
  return (
    <div className={`${sans.variable} ${serif.variable} ${latin.variable} contents`}>
      <PortalPage />
    </div>
  );
}
