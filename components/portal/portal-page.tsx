import type { ReactNode } from "react";
import { AskWiseMark, CodingMark, LogicMark } from "@/components/askwise-marks";
import { TrialForm } from "@/components/portal/trial-form";
import { APP_ORIGIN } from "@/lib/site";

const LOGIC_ORIGIN = "https://logic.ai-learning.com.tw";

const SERIF = "font-[family-name:var(--font-askwise-serif)] font-black";
const LATIN = "font-[family-name:var(--font-askwise-latin)]";
const CARD = "rounded-2xl border border-[var(--aw-line)] bg-[var(--aw-panel)]";
const MUTED = "text-[var(--aw-muted)]";

function Section({ id, soft, children, label }: { id?: string; soft?: boolean; children: ReactNode; label?: string }) {
  return (
    <section
      id={id}
      aria-label={label}
      className={`scroll-mt-20 py-12 sm:py-[72px] ${soft ? "border-y border-[var(--aw-line)] bg-[var(--aw-soft)]" : ""}`}
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8">{children}</div>
    </section>
  );
}

function Heading({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="mb-8 flex max-w-[40em] flex-col gap-2.5">
      <h2 className={`${SERIF} text-[26px] leading-snug sm:text-[30px]`}>{title}</h2>
      {lead && <p className={`text-base leading-[1.8] ${MUTED}`}>{lead}</p>}
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <li className="rounded-full bg-[var(--aw-chip)] px-2.5 py-1 text-[13px]">{children}</li>;
}

const HIGHLIGHTS = [
  { title: "Google 帳號登入", body: "師生不必另外註冊" },
  { title: "老師確認才公佈", body: "AI 評分是建議，不是定案" },
  { title: "不送學生個資給 AI", body: "姓名、學號、Email 都不送" },
  { title: "大學課堂試辦中", body: "大一程式設計與邏輯課程" },
];

const PROBLEMS = [
  { tag: "難題一", title: "學生直接請 AI 寫答案", body: "AI 助理只提問、不給完整解答；作答時禁止貼上，並偵測疑似貼上與自動化操作。" },
  { tag: "難題二", title: "大班課沒辦法一對一引導", body: "每位學生都有 AI 助理陪著解題，並依學生已掌握與較弱的觀念調整提問。" },
  { tag: "難題三", title: "只看答案對錯，看不到思考", body: "保留完整作答與對話紀錄，依題目理解、解題邏輯等面向評量，老師可修改或要求重評。" },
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
  { title: "送給 AI 的內容不含學生個資。", body: "學生姓名、學號與 Email 不會出現在給 AI 的內容中。" },
  { title: "答案不外流。", body: "隱藏測資與參考解答不會傳到學生端，也不會給 AI 助理。" },
  { title: "成績由老師把關。", body: "AI 評分預設要老師確認才公佈，每次改分都留下紀錄。" },
  { title: "學生程式隔離執行。", body: "學生寫的程式送到獨立的執行環境，不在網站主機上執行。" },
];

const STEPS = [
  { title: "申請與說明", body: "填寫申請表，了解課程需求與適合的平台。" },
  { title: "開設試辦課", body: "建立教師帳號，開課、匯入名單、挑選題目。" },
  { title: "課堂試用", body: "學生實際作答，老師審核 AI 評分、查看學習地圖。" },
  { title: "擴大使用", body: "批次開設其他班級，作業可跨班共用。" },
];

const FAQ = [
  { q: "學生會不會從 AI 助理拿到答案？", a: "AI 助理只提問與提示。回覆送出前會檢查是否有過長的程式碼，或與參考解答太接近，有的話要求重寫。" },
  { q: "AI 評分可以直接當成績嗎？", a: "預設要老師確認才公佈。老師也可以為作業開啟直接套用，遇到分數過高或過低、疑似貼上等情況仍會留給老師審核。" },
  { q: "老師可以用自己的題目嗎？", a: "可以。老師能在題庫新增題目，或匯入 DOMjudge 格式的題目；存檔前會用參考解答跑過所有測資。" },
  { q: "學生使用時遇到問題怎麼辦？", a: "請先洽授課老師；學校的導入與帳號問題，可透過申請表與我們聯繫。" },
];

const NAV = [
  { href: "#platforms", label: "平台" },
  { href: "#schools", label: "學校管理" },
  { href: "#trust", label: "資料與安全" },
  { href: "#adopt", label: "導入方式" },
  { href: "#faq", label: "常見問題" },
];

/** The AI 問思學院 portal at ai-learning.com.tw: for schools and teachers choosing a platform. */
export function PortalPage() {
  return (
    <div className="askwise flex min-h-screen flex-col bg-[var(--aw-bg)] font-[family-name:var(--font-askwise-sans)] text-[var(--aw-ink)]">
      <header className="sticky top-0 z-10 border-b border-[var(--aw-line)] bg-[var(--aw-bg)]/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] w-full max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-3 rounded-md text-[var(--aw-mark)]">
            <AskWiseMark size={40} />
            <span className="flex flex-col leading-tight">
              <span className="flex items-center gap-1.5">
                <span className={`${LATIN} rounded-[5px] bg-[#C8442F] px-1 py-[3px] text-[11px] font-black leading-none text-white`}>AI</span>
                <span className="text-xl font-black tracking-wide text-[var(--aw-ink)]">問思學院</span>
              </span>
              <span className={`${LATIN} pl-0.5 text-[10px] font-extrabold tracking-[0.4em] ${MUTED}`}>AskWise</span>
            </span>
          </a>
          <nav aria-label="主要導覽" className="hidden gap-6 text-[15px] font-medium lg:flex">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className={`rounded-md ${MUTED} hover:text-[var(--aw-ink)]`}>
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#apply"
            className="inline-flex min-h-11 items-center rounded-[10px] bg-[var(--aw-coral-bg)] px-4 text-[15px] font-bold text-white hover:brightness-110"
          >
            申請試用
          </a>
        </div>
      </header>

      <main id="top" className="flex-1">
        <section className="mx-auto w-full max-w-[1160px] px-5 pt-10 pb-10 sm:px-8 sm:pt-[72px] sm:pb-14">
          <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div className="flex flex-col gap-5">
              <p className="text-sm font-bold tracking-[0.15em] text-[var(--aw-coral)]">給學校與老師的 AI 提問式學習平台</p>
              <h1 className={`${SERIF} text-[34px] leading-[1.3] sm:text-[46px]`}>
                讓 AI 陪學生思考
                <br />
                不替學生寫答案
              </h1>
              <p className={`max-w-[34em] text-[17px] leading-[1.85] ${MUTED}`}>
                AI 問思學院的每個平台，都由 AI 一步步提問引導學生，而不是直接給答案。老師看得到學生怎麼想、在哪裡卡住，成績與回饋由老師把關。
              </p>
              <div className="mt-1 flex flex-wrap gap-3">
                <a href="#apply" className="inline-flex min-h-12 items-center rounded-xl bg-[var(--aw-navy)] px-6 text-base font-bold text-[#fff6ec] hover:brightness-110">
                  申請學校試用
                </a>
                <a
                  href="#platforms"
                  className="inline-flex min-h-12 items-center rounded-xl border-[1.5px] border-[var(--aw-line)] bg-[var(--aw-panel)] px-6 text-base font-bold hover:bg-[var(--aw-soft)]"
                >
                  認識兩個平台
                </a>
              </div>
            </div>
            <div aria-hidden className="hidden flex-col gap-3.5 rounded-3xl border border-[var(--aw-line)] bg-[var(--aw-soft)] p-7 lg:flex">
              <p className="max-w-[82%] self-start rounded-2xl rounded-bl-[4px] border border-[var(--aw-line)] bg-[var(--aw-panel)] px-4 py-3 text-[15px] leading-relaxed">
                題目要你算什麼？先用自己的話說說看。
              </p>
              <p className="max-w-[82%] self-end rounded-2xl rounded-br-[4px] bg-[var(--aw-navy)] px-4 py-3 text-[15px] leading-relaxed text-[#fff6ec]">
                要把 1 加到 n，算出總和。
              </p>
              <p className="max-w-[82%] self-start rounded-2xl rounded-bl-[4px] border border-[var(--aw-line)] bg-[var(--aw-panel)] px-4 py-3 text-[15px] leading-relaxed">
                很好。那每一步要重複做的事情是什麼？
              </p>
              <p className={`text-right text-xs ${MUTED}`}>示意對話</p>
            </div>
          </div>
        </section>

        <section aria-label="重點" className="mx-auto w-full max-w-[1160px] px-5 pb-12 sm:px-8 sm:pb-16">
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className={`${CARD} flex flex-col gap-1 rounded-[14px] px-5 py-4`}>
                <b className="text-base">{item.title}</b>
                <span className={`text-sm leading-relaxed ${MUTED}`}>{item.body}</span>
              </li>
            ))}
          </ul>
        </section>

        <Section soft>
          <Heading title="學生都在用 AI，學校要的是讓 AI 幫學生學會" lead="問思學院針對三個常見的教學難題設計。" />
          <div className="grid gap-5 md:grid-cols-3">
            {PROBLEMS.map((item) => (
              <div key={item.title} className={`${CARD} flex flex-col gap-2.5 rounded-[18px] p-6`}>
                <p className="text-[13px] font-bold text-[var(--aw-coral)]">{item.tag}</p>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className={`text-[15px] leading-[1.8] ${MUTED}`}>{item.body}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="platforms">
          <Heading title="平台" lead="依課程需要選用，背後是同一套提問式教學方法。" />
          <div className="grid gap-6 md:grid-cols-2">
            <PlatformCard
              href={APP_ORIGIN}
              mark={<CodingMark size={56} label="程式問思標誌" />}
              chip="#14865F"
              name="程式問思"
              en="CodeWise"
              subtitle="程式設計・coding.ai-learning.com.tw"
              body="學生在網頁上寫程式解題，AI 助理用提問引導；作答結束後 AI 依五個面向評量思考過程，老師確認後公佈。支援作業、考試、自學模式與知識點學習地圖。"
              tags={["Python・C・C++・Java・C#", "內建分級練習題庫", "中文・English・Tiếng Việt 對話"]}
            />
            <PlatformCard
              href={LOGIC_ORIGIN}
              mark={<LogicMark size={56} label="邏輯問思標誌" />}
              chip="#9A6412"
              name="邏輯問思"
              en="LogicWise"
              subtitle="邏輯思維・logic.ai-learning.com.tw"
              body="「宜境・邏輯召喚師」：不用先會寫程式。學生和召喚獸夥伴一起闖關，同一段程式用積木、虛擬碼與 Python 並排，一步步學會電腦怎麼「想事情」。"
              tags={["七章主線、56 關", "逐步執行", "教師後台"]}
            />
          </div>
        </Section>

        <Section id="schools" soft>
          <Heading title="給學校的管理功能" lead="從一門課開始，也能一次開設多個班級。以下功能目前在程式問思提供。" />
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
          <div className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
            <Heading title="資料與安全" lead="學校導入 AI，最在意學生資料與評分是否可靠。這些是平台目前的做法。" />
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
          <Heading title="導入方式" lead="建議從一門課試辦開始，確認適合再擴大。方案依學校規模、班級數與使用量規劃，申請試用時一併說明。" />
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
          <div className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
            <Heading title="申請學校試用" lead="留下學校與課程資訊，我們會與您聯繫，安排說明與試辦。" />
            <TrialForm />
          </div>
        </Section>

        <Section id="faq" soft>
          <Heading title="常見問題" />
          <div className="flex flex-col gap-3">
            {FAQ.map((item) => (
              <div key={item.q} className={`${CARD} rounded-[14px] px-5 py-5`}>
                <h3 className="mb-1.5 text-base font-bold">{item.q}</h3>
                <p className={`text-[15px] leading-[1.8] ${MUTED}`}>{item.a}</p>
              </div>
            ))}
          </div>
        </Section>
      </main>

      <footer className="border-t border-[var(--aw-line)]">
        <div className={`mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-3 px-5 py-6 text-[13px] sm:px-8 ${MUTED}`}>
          <span>© 2026 AI 問思學院 AskWise</span>
          <span className="flex flex-wrap gap-4">
            <a href={APP_ORIGIN} className="underline underline-offset-2">程式問思</a>
            <a href={LOGIC_ORIGIN} className="underline underline-offset-2">邏輯問思</a>
            <a href={`${APP_ORIGIN}/privacy`} className="underline underline-offset-2">隱私權政策</a>
            <a href={`${APP_ORIGIN}/terms`} className="underline underline-offset-2">服務條款</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

function PlatformCard(props: {
  href: string;
  mark: ReactNode;
  chip: string;
  name: string;
  en: string;
  subtitle: string;
  body: string;
  tags: string[];
}) {
  return (
    <a href={props.href} className={`${CARD} flex flex-col gap-[18px] rounded-[20px] p-7 transition-transform hover:-translate-y-0.5`}>
      <div className="flex items-center gap-3.5">
        <span className="grid size-14 flex-none place-items-center rounded-[14px] bg-[#FFF6EC] text-[#23345C]">{props.mark}</span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-1.5 text-[22px] font-black">
            <span className={`${LATIN} rounded-[5px] px-[5px] py-[3px] text-[11px] font-black leading-none text-white`} style={{ background: props.chip }}>
              AI
            </span>
            {props.name}
            <span className={`${LATIN} ml-1 text-[11px] font-extrabold tracking-[0.3em] ${MUTED}`}>{props.en}</span>
          </div>
          <p className={`text-[13px] ${MUTED}`}>{props.subtitle}</p>
        </div>
      </div>
      <p className="text-[15px] leading-[1.85]">{props.body}</p>
      <ul className="flex flex-wrap gap-2">
        {props.tags.map((tag) => (
          <Chip key={tag}>{tag}</Chip>
        ))}
      </ul>
      <span className="mt-auto text-[15px] font-bold text-[var(--aw-coral)]">進入{props.name} →</span>
    </a>
  );
}
