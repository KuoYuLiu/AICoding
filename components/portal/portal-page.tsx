import Image from "next/image";
import type { ReactNode } from "react";
import { AskWiseMark, CodingMark, LogicMark, ThinkMark } from "@/components/askwise-marks";
import { TrialForm } from "@/components/portal/trial-form";
import { APP_ORIGIN, LOGIC_ORIGIN, THINK_ORIGIN } from "@/lib/site";

const SERIF = "font-[family-name:var(--font-askwise-serif)] font-black";
const LATIN = "font-[family-name:var(--font-askwise-latin)]";
const CARD = "rounded-2xl border border-[var(--aw-line)] bg-[var(--aw-panel)]";
const MUTED = "text-[var(--aw-muted)]";
const WRAP = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

function Section({ id, soft, children, label }: { id?: string; soft?: boolean; children: ReactNode; label?: string }) {
  return (
    <section
      id={id}
      aria-label={label}
      className={`scroll-mt-20 py-14 sm:py-20 ${soft ? "border-y border-[var(--aw-line)] bg-[var(--aw-soft)]" : ""}`}
    >
      <div className={WRAP}>{children}</div>
    </section>
  );
}

function Heading({ kicker, title, lead }: { kicker?: string; title: string; lead?: string }) {
  return (
    <div className="mb-10 flex max-w-[42em] flex-col gap-3">
      {kicker && <p className={`${LATIN} text-[13px] font-extrabold tracking-[0.2em] text-[var(--aw-coral)] uppercase`}>{kicker}</p>}
      <h2 className={`${SERIF} text-[28px] leading-snug sm:text-[34px]`}>{title}</h2>
      {lead && <p className={`text-base leading-[1.85] sm:text-[17px] ${MUTED}`}>{lead}</p>}
    </div>
  );
}

type Platform = {
  id: string;
  step: string;
  href: string;
  mark: ReactNode;
  color: string;
  name: string;
  en: string;
  subtitle: string;
  stage: string;
  audience: string;
  body: string;
  stats: { value: string; label: string }[];
  tags: string[];
  art: ReactNode;
};

const PLATFORMS: Platform[] = [
  {
    id: "think",
    step: "01",
    href: THINK_ORIGIN,
    mark: <ThinkMark size={52} label="思辨問思標誌" />,
    color: "#2446E0",
    name: "思辨問思",
    en: "ThinkWise",
    subtitle: "AI 素養與倫理・think.ai-learning.com.tw",
    stage: "先學會和 AI 相處",
    audience: "高中生與大一新生",
    body: "「思考不外包 THINK QUEST」：用手機闖關打怪，在情境題裡練習不外包作業、查證 AI、保護個資與誠實引用，再進一步看穿偏見與深偽、負責任地使用 AI。",
    stats: [
      { value: "4", label: "章" },
      { value: "16", label: "關魔王" },
      { value: "160", label: "道情境題" },
    ],
    tags: ["對應 UNESCO 學生 AI 能力框架", "掃碼加入，只填暱稱", "全班即時闖關"],
    art: (
      <Image
        src="/portal/think-scene.webp"
        alt=""
        width={880}
        height={586}
        sizes="(min-width: 1024px) 380px, 100vw"
        className="size-full object-cover"
      />
    ),
  },
  {
    id: "logic",
    step: "02",
    href: LOGIC_ORIGIN,
    mark: <LogicMark size={52} label="邏輯問思標誌" />,
    color: "#A86A0C",
    name: "邏輯問思",
    en: "LogicWise",
    subtitle: "邏輯思維・logic.ai-learning.com.tw",
    stage: "再學會電腦怎麼想",
    audience: "還沒學過程式的學生",
    body: "「宜境・邏輯召喚師」：不用先會寫程式。學生和召喚獸夥伴一起闖關，同一段程式用積木、虛擬碼與 Python 並排，逐步執行看清楚電腦做了什麼。",
    stats: [
      { value: "9", label: "章主線" },
      { value: "8", label: "關一章" },
      { value: "14", label: "週走完" },
    ],
    tags: ["積木・虛擬碼・Python", "逐步執行", "教師後台"],
    art: (
      <div className="relative size-full bg-[radial-gradient(circle_at_50%_60%,#3a3f7a_0%,#1a1d42_70%)]">
        <Image
          src="/portal/logic-mascot.webp"
          alt=""
          width={440}
          height={467}
          sizes="220px"
          className="absolute inset-x-0 bottom-0 mx-auto h-[92%] w-auto"
        />
      </div>
    ),
  },
  {
    id: "coding",
    step: "03",
    href: APP_ORIGIN,
    mark: <CodingMark size={52} label="程式問思標誌" />,
    color: "#14865F",
    name: "程式問思",
    en: "CodeWise",
    subtitle: "程式設計・coding.ai-learning.com.tw",
    stage: "最後自己寫出程式",
    audience: "程式設計課的學生",
    body: "學生在網頁上寫程式解題，AI 助理用提問引導、不給答案；作答結束後 AI 依五個面向評量思考過程，老師確認後公佈。支援作業、考試、自學模式與知識點學習地圖。",
    stats: [
      { value: "5", label: "種程式語言" },
      { value: "5", label: "個評量面向" },
      { value: "3", label: "種對話語言" },
    ],
    tags: ["Python・C・C++・Java・C#", "內建分級練習題庫", "考試與防弊"],
    art: <CodeArt />,
  },
];

const PRINCIPLES = [
  {
    title: "先提問，不給答案",
    body: "三個平台都讓學生自己想：思辨問思在情境裡做判斷，邏輯問思一步步推演，程式問思的 AI 助理只提問與提示。",
  },
  {
    title: "老師看得到過程",
    body: "老師後台看得到學生的作答與卡關的地方；程式問思保留完整的對話與打字紀錄，AI 評分要老師確認才公佈。",
  },
  {
    title: "學生資料越少越好",
    body: "思辨問思不需要帳號，也不收姓名或學號；程式問思送給 AI 的內容不含學生姓名、學號與 Email。",
  },
];

const COMPARE: { label: string; values: [string, string, string] }[] = [
  { label: "適合對象", values: ["高中生與大一新生", "還沒學過程式的學生", "程式設計課的學生"] },
  { label: "學什麼", values: ["AI 素養與 AI 倫理", "邏輯與計算思維", "寫程式解題"] },
  { label: "上課方式", values: ["老師開場次，全班用手機闖關", "學生與夥伴一起闖關", "作業、考試與自學"] },
  { label: "學生怎麼加入", values: ["掃碼輸入場次代碼，只填暱稱", "Google 帳號登入", "Google 帳號＋課程代碼"] },
  { label: "建議時數", values: ["一章約 50 分鐘", "一學期 14 週", "依課程安排"] },
];

const ADMIN_FEATURES = [
  { title: "帳號與角色", body: "系統管理者、教師、助教、學生四種角色；助教可審核成績，不能修改課程或公佈成績。" },
  { title: "批次開課", body: "系統管理者用 CSV 一次建立多門課與授課教師帳號，自動產生課程代碼。" },
  { title: "名單與加入", body: "老師匯入學號與姓名，學生用 Google 帳號和課程代碼加入，一個學號只綁一個帳號。" },
  { title: "跨班共用作業", body: "同一份作業可套用到其他班級，時間同步，各班名單與成績分開。" },
  { title: "考試與防弊", body: "全螢幕作答、離開畫面次數上限，可限定只能用 Safe Exam Browser。仍需搭配監考。" },
  { title: "報表與匯出", body: "全班知識點學習地圖、個人學習報告，成績可依需要的欄位匯出成 CSV。" },
];

const TRUST = [
  { title: "送給 AI 的內容不含學生個資。", body: "程式問思不會把學生姓名、學號與 Email 放進給 AI 的內容。" },
  { title: "不用帳號也能上課。", body: "思辨問思的學生只填暱稱就能加入場次，不收姓名或學號。" },
  { title: "答案不外流。", body: "程式問思的隱藏測資與參考解答不會傳到學生端，也不會給 AI 助理。" },
  { title: "成績由老師把關。", body: "AI 評分預設要老師確認才公佈，每次改分都留下紀錄。" },
  { title: "學生程式隔離執行。", body: "學生寫的程式送到獨立的執行環境，不在網站主機上執行。" },
];

const STEPS = [
  { title: "申請與說明", body: "填寫申請表，說明課程與學生，我們建議適合的平台。" },
  { title: "開設試辦課", body: "建立教師帳號，開課或開場次，準備第一堂課。" },
  { title: "課堂試用", body: "學生實際使用，老師在後台看進度、審核成績。" },
  { title: "擴大使用", body: "確認適合後，再開設其他班級或加入其他平台。" },
];

const FAQ = [
  { q: "三個平台要一起用嗎？", a: "不用。三個平台各自獨立，可以只用其中一個，也可以依「思辨 → 邏輯 → 程式」的順序串成一條學習路徑。" },
  { q: "思辨問思需要學生帳號嗎？", a: "不需要。老師在後台開場次，學生用手機掃 QR Code 或輸入 4 位數代碼加入，只填暱稱。" },
  { q: "學生會不會從 AI 助理拿到答案？", a: "程式問思的 AI 助理只提問與提示。回覆送出前會檢查是否有過長的程式碼，或與參考解答太接近，有的話要求重寫。" },
  { q: "AI 評分可以直接當成績嗎？", a: "預設要老師確認才公佈。老師也可以為作業開啟直接套用，遇到分數過高或過低、疑似貼上等情況仍會留給老師審核。" },
  { q: "老師可以用自己的題目嗎？", a: "程式問思可以。老師能在題庫新增題目，或匯入 DOMjudge 格式的題目；存檔前會用參考解答跑過所有測資。" },
  { q: "學生使用時遇到問題怎麼辦？", a: "請先洽授課老師；學校的導入與帳號問題，可透過申請表與我們聯繫。" },
];

const NAV = [
  { href: "#platforms", label: "三個平台" },
  { href: "#compare", label: "怎麼選" },
  { href: "#schools", label: "學校管理" },
  { href: "#trust", label: "資料與安全" },
  { href: "#adopt", label: "導入方式" },
  { href: "#faq", label: "常見問題" },
];

/** The AI 問思學院 portal at ai-learning.com.tw: for schools and teachers choosing a platform. */
export function PortalPage() {
  return (
    <div className="askwise flex min-h-screen flex-col bg-[var(--aw-bg)] font-[family-name:var(--font-askwise-sans)] text-[var(--aw-ink)]">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#141a36]/95 text-[#fff6ec] backdrop-blur">
        <div className={`${WRAP} flex h-[72px] items-center justify-between gap-4`}>
          <a href="#top" className="flex items-center gap-3 rounded-md text-[#fff6ec]">
            <AskWiseMark size={40} />
            <span className="flex flex-col leading-tight">
              <span className="flex items-center gap-1.5">
                <span className={`${LATIN} rounded-[5px] bg-[#C8442F] px-1 py-[3px] text-[11px] font-black leading-none text-white`}>AI</span>
                <span className="text-xl font-black tracking-wide">問思學院</span>
              </span>
              <span className={`${LATIN} pl-0.5 text-[10px] font-extrabold tracking-[0.4em] text-[#c9cbe0]`}>AskWise</span>
            </span>
          </a>
          <nav aria-label="主要導覽" className="hidden gap-6 text-[15px] font-medium xl:flex">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="rounded-md text-[#c9cbe0] hover:text-white">
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#apply"
            className="inline-flex min-h-11 items-center rounded-[10px] bg-[#C8442F] px-4 text-[15px] font-bold text-white hover:brightness-110"
          >
            申請試用
          </a>
        </div>
      </header>

      <main id="top" className="flex-1">
        <section className="relative overflow-hidden bg-[linear-gradient(160deg,#141a36_0%,#2b2a5e_55%,#4a3270_100%)] text-[#fff6ec]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(255,246,236,0.55)_1px,transparent_1px)] [background-size:28px_28px]"
          />
          <div className={`${WRAP} relative grid items-center gap-12 pt-12 pb-16 sm:pt-20 sm:pb-24 lg:grid-cols-[1.05fr_1fr]`}>
            <div className="flex flex-col gap-6">
              <p className="text-sm font-bold tracking-[0.15em] text-[#FFCC1F]">AI 問思學院・給學校與老師的 AI 提問式學習平台</p>
              <h1 className={`${SERIF} text-[38px] leading-[1.25] sm:text-[54px]`}>
                讓 AI 陪學生思考
                <br />
                不替學生寫答案
              </h1>
              <p className="max-w-[34em] text-[17px] leading-[1.9] text-[#dcdcec]">
                從認識 AI、學會邏輯，到自己寫出程式：三個平台都用提問引導學生自己想，老師看得到學生怎麼想、在哪裡卡住。
              </p>
              <div className="mt-1 flex flex-wrap gap-3">
                <a href="#apply" className="inline-flex min-h-12 items-center rounded-xl bg-[#FFCC1F] px-6 text-base font-bold text-[#1e2a44] hover:brightness-105">
                  申請學校試用
                </a>
                <a
                  href="#platforms"
                  className="inline-flex min-h-12 items-center rounded-xl border-[1.5px] border-white/30 px-6 text-base font-bold hover:bg-white/10"
                >
                  認識三個平台
                </a>
              </div>
            </div>
            <HeroTiles />
          </div>
        </section>

        <section aria-label="重點" className={`${WRAP} relative z-10 -mt-8 pb-4`}>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              { title: "三個平台、一套方法", body: "AI 素養、邏輯思維、程式設計" },
              { title: "老師確認才公佈", body: "AI 評分是建議，不是定案" },
              { title: "學生個資不送 AI", body: "姓名、學號、Email 都不送" },
              { title: "大學課堂試辦中", body: "大一程式設計與邏輯課程" },
            ].map((item) => (
              <li key={item.title} className={`${CARD} flex flex-col gap-1 rounded-[14px] px-5 py-4 shadow-[0_8px_24px_rgba(20,26,54,0.08)]`}>
                <b className="text-base">{item.title}</b>
                <span className={`text-sm leading-relaxed ${MUTED}`}>{item.body}</span>
              </li>
            ))}
          </ul>
        </section>

        <Section id="platforms" label="一條學習路徑，三個平台">
          <Heading
            kicker="Three platforms"
            title="一條學習路徑，三個平台"
            lead="先學會和 AI 相處，再學會電腦怎麼想，最後自己寫出程式。三個平台可以單獨使用，也可以依序串成一門課的學習路徑。"
          />
          <ol className="grid gap-6 lg:grid-cols-3">
            {PLATFORMS.map((platform) => (
              <li key={platform.id} className="flex">
                <PlatformCard platform={platform} />
              </li>
            ))}
          </ol>
        </Section>

        <Section id="compare" soft>
          <Heading kicker="Compare" title="怎麼選平台" lead="依學生的程度與課程目標挑選，也可以向我們說明需求，一起規劃。" />
          <div className={`${CARD} overflow-x-auto`}>
            <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
              <caption className="sr-only">三個平台比較</caption>
              <thead>
                <tr className="border-b border-[var(--aw-line)]">
                  <th scope="col" className={`w-[16%] px-5 py-4 text-sm font-bold ${MUTED}`}>
                    <span className="sr-only">項目</span>
                  </th>
                  {PLATFORMS.map((platform) => (
                    <th key={platform.id} scope="col" className="px-5 py-4">
                      <span className="flex items-center gap-2 text-[17px] font-black">
                        <span aria-hidden className="size-2.5 rounded-full" style={{ background: platform.color }} />
                        {platform.name}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row) => (
                  <tr key={row.label} className="border-b border-[var(--aw-line)] last:border-b-0">
                    <th scope="row" className={`px-5 py-4 text-sm font-bold ${MUTED}`}>
                      {row.label}
                    </th>
                    {row.values.map((value, index) => (
                      <td key={PLATFORMS[index].id} className="px-5 py-4 leading-relaxed">
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section label="教學原則">
          <Heading kicker="Our approach" title="同一套教學原則" lead="學生都在用 AI。問思學院要的，是讓 AI 幫學生學會，而不是替學生完成。" />
          <div className="grid gap-5 md:grid-cols-3">
            {PRINCIPLES.map((item, index) => (
              <div key={item.title} className={`${CARD} flex flex-col gap-3 rounded-[18px] p-6`}>
                <span className={`${LATIN} text-[28px] leading-none font-black text-[var(--aw-coral)]`}>{String(index + 1).padStart(2, "0")}</span>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className={`text-[15px] leading-[1.85] ${MUTED}`}>{item.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="schools" soft>
          <Heading kicker="For schools" title="給學校的管理功能" lead="從一門課開始，也能一次開設多個班級。以下功能目前在程式問思提供。" />
          <div className="grid gap-5 md:grid-cols-3">
            {ADMIN_FEATURES.map((item) => (
              <div key={item.title} className={`${CARD} flex flex-col gap-2 p-5`}>
                <h3 className="text-[17px] font-bold">{item.title}</h3>
                <p className={`text-[15px] leading-[1.75] ${MUTED}`}>{item.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="trust">
          <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
            <Heading kicker="Data & safety" title="資料與安全" lead="學校導入 AI，最在意學生資料與評分是否可靠。這些是平台目前的做法。" />
            <ul className="flex flex-col gap-4">
              {TRUST.map((item) => (
                <li key={item.title} className="flex gap-3 text-[15px] leading-[1.75]">
                  <span aria-hidden className="mt-2 size-2.5 flex-none rounded-full bg-[var(--aw-coral)]" />
                  <span>
                    <b>{item.title}</b>
                    {item.body}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="adopt" soft>
          <Heading kicker="Getting started" title="導入方式" lead="建議從一門課試辦開始，確認適合再擴大。方案依學校規模、班級數與使用量規劃，申請試用時一併說明。" />
          <ol className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {STEPS.map((item, index) => (
              <li key={item.title} className={`${CARD} flex flex-col gap-2 p-5`}>
                <span className={`${LATIN} text-[22px] font-black text-[var(--aw-coral)]`}>{index + 1}</span>
                <b className="text-base">{item.title}</b>
                <span className={`text-sm leading-[1.7] ${MUTED}`}>{item.body}</span>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="apply">
          <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
            <Heading kicker="Apply" title="申請學校試用" lead="留下學校與課程資訊，我們會與您聯繫，安排說明與試辦。" />
            <TrialForm />
          </div>
        </Section>

        <Section id="faq" soft>
          <Heading kicker="FAQ" title="常見問題" />
          <div className="grid gap-3 md:grid-cols-2">
            {FAQ.map((item) => (
              <div key={item.q} className={`${CARD} rounded-[14px] px-5 py-5`}>
                <h3 className="mb-1.5 text-base font-bold">{item.q}</h3>
                <p className={`text-[15px] leading-[1.8] ${MUTED}`}>{item.a}</p>
              </div>
            ))}
          </div>
        </Section>
      </main>

      <footer className="bg-[#141a36] text-[#c9cbe0]">
        <div className={`${WRAP} grid gap-8 py-10 text-sm sm:grid-cols-[1.4fr_1fr_1fr]`}>
          <div className="flex flex-col gap-3">
            <span className="flex items-center gap-2.5 text-[#fff6ec]">
              <AskWiseMark size={32} />
              <b className="text-base">AI 問思學院 AskWise</b>
            </span>
            <p className="leading-relaxed">讓 AI 陪學生思考，不替學生寫答案。</p>
          </div>
          <div className="flex flex-col gap-2">
            <b className="text-[#fff6ec]">平台</b>
            {PLATFORMS.map((platform) => (
              <a key={platform.id} href={platform.href} className="w-fit rounded underline-offset-2 hover:text-white hover:underline">
                {platform.name} {platform.en}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <b className="text-[#fff6ec]">說明</b>
            <a href="#apply" className="w-fit rounded underline-offset-2 hover:text-white hover:underline">申請學校試用</a>
            <a href={`${APP_ORIGIN}/privacy`} className="w-fit rounded underline-offset-2 hover:text-white hover:underline">隱私權政策</a>
            <a href={`${APP_ORIGIN}/terms`} className="w-fit rounded underline-offset-2 hover:text-white hover:underline">服務條款</a>
          </div>
        </div>
        <div className={`${WRAP} border-t border-white/10 py-5 text-[13px]`}>© 2026 AI 問思學院 AskWise</div>
      </footer>
    </div>
  );
}

/** The hero's three tiles: each platform's picture, linking to it. */
function HeroTiles() {
  const [think, logic, coding] = PLATFORMS;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      <HeroTile platform={think} className="col-span-2 aspect-[16/8]" />
      <HeroTile platform={logic} className="aspect-square" />
      <HeroTile platform={coding} className="aspect-square" />
    </div>
  );
}

function HeroTile({ platform, className }: { platform: Platform; className: string }) {
  return (
    <a
      href={platform.href}
      aria-label={`${platform.name} ${platform.en}`}
      className={`group relative overflow-hidden rounded-[20px] border-2 border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-1 ${className}`}
    >
      {platform.art}
      <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/75 to-transparent px-4 pt-10 pb-3 text-[#fff6ec]">
        <span className={`${LATIN} rounded-[5px] px-[5px] py-[3px] text-[10px] font-black leading-none text-white`} style={{ background: platform.color }}>
          AI
        </span>
        <b className="text-[17px]">{platform.name}</b>
        <span className={`${LATIN} text-[10px] font-extrabold tracking-[0.25em] text-[#dcdcec]`}>{platform.en}</span>
      </span>
    </a>
  );
}

function PlatformCard({ platform }: { platform: Platform }) {
  return (
    <a
      href={platform.href}
      className={`${CARD} flex w-full flex-col overflow-hidden rounded-[22px] transition-transform hover:-translate-y-1`}
      style={{ borderTop: `5px solid ${platform.color}` }}
    >
      <div aria-hidden className="relative aspect-[16/9] overflow-hidden">
        {platform.art}
        <span className={`${LATIN} absolute top-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-black tracking-[0.15em] text-white`}>
          STEP {platform.step}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-[52px] flex-none place-items-center rounded-[14px] bg-[#FFF6EC] text-[#23345C]">{platform.mark}</span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-1.5 text-[22px] font-black">
              <span className={`${LATIN} rounded-[5px] px-[5px] py-[3px] text-[11px] font-black leading-none text-white`} style={{ background: platform.color }}>
                AI
              </span>
              {platform.name}
              <span className={`${LATIN} ml-1 text-[11px] font-extrabold tracking-[0.3em] ${MUTED}`}>{platform.en}</span>
            </div>
            <p className={`text-[13px] ${MUTED}`}>{platform.subtitle}</p>
          </div>
        </div>
        <p className="flex items-center gap-2 text-[15px] font-bold">
          <span aria-hidden className="size-2.5 flex-none rounded-full" style={{ background: platform.color }} />
          {platform.stage}・{platform.audience}
        </p>
        <p className="text-[15px] leading-[1.85]">{platform.body}</p>
        <dl className="grid grid-cols-3 gap-2">
          {platform.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center rounded-xl bg-[var(--aw-chip)] px-2 py-2.5">
              <dt className={`order-last mt-1 text-xs ${MUTED}`}>{stat.label}</dt>
              <dd className={`${LATIN} text-[22px] leading-none font-black`}>{stat.value}</dd>
            </div>
          ))}
        </dl>
        <ul className="flex flex-wrap gap-2">
          {platform.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-[var(--aw-line)] px-2.5 py-1 text-[13px]">
              {tag}
            </li>
          ))}
        </ul>
        <span className="mt-auto pt-1 text-[15px] font-bold text-[var(--aw-coral)]">進入{platform.name} →</span>
      </div>
    </a>
  );
}

/** 程式問思's picture: a small editor with an AI question beside it (illustrative). */
function CodeArt() {
  return (
    <div className="flex size-full flex-col justify-center gap-3 bg-[linear-gradient(150deg,#0f2a24_0%,#123c33_100%)] p-[7%] text-left">
      <pre className={`rounded-xl bg-black/35 p-3 font-mono text-[clamp(10px,1.2vw,13px)] leading-relaxed text-[#d7f5e8]`}>
        <span className="text-[#7fd6b0]">total</span> = 0{"\n"}
        <span className="text-[#f2c14e]">for</span> i <span className="text-[#f2c14e]">in</span> range(1, n + 1):{"\n"}
        {"    "}total += i
      </pre>
      <p className="max-w-[88%] self-end rounded-2xl rounded-br-[4px] bg-[#fff6ec] px-3 py-2 text-[clamp(11px,1.2vw,14px)] leading-snug text-[#1e2a44]">
        每一圈 total 會怎麼變？先用 n = 3 想想看。
      </p>
    </div>
  );
}
