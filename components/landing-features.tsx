import type { ReactNode } from "react";

/**
 * Landing page: what the platform does beyond a single problem — knowledge points, review that
 * the assistant arranges, and the tools a course needs. Only describes features that exist.
 */
export function LandingFeatures() {
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-16 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">平台特色</p>
        <h2 id="features-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          看見學生卡在哪個觀念，也陪他補回來
        </h2>
        <p className="mt-2 max-w-2xl text-zinc-600 dark:text-zinc-400">
          每道題目都對應到知識點。AI 助理在對話中留意學生哪裡卡住，必要時講解觀念、安排複習，讓每一題都累積成看得見的學習進度。
        </p>

        <div className="mt-12 space-y-8">
          <Highlight
            eyebrow="知識點學習地圖"
            title="每個觀念學到哪裡，一目了然"
            body="題目依知識點標記，作答結果與 AI 助理的觀察會累積成熟練度。學生隨時可以在課程頁看自己的學習地圖與建議複習；老師看全班的知識點掌握度熱度圖，點進去就是每位學生的學習報表。"
            points={["學生的學習地圖不必等老師公佈就看得到", "老師另有全班熱度圖與個人報表", "Python、C、C++、Java、C# 各有內建知識點表與先備關係"]}
            preview={<MasteryPreview />}
          />
          <Highlight
            eyebrow="自學模式：AI 助理協助複習"
            title="卡住時先補觀念，再回到題目"
            body="老師為課程開啟自學模式後，AI 助理可以用與本題無關的小例子講解觀念，並用小問題確認學生真的懂了。講解後仍然卡住，系統會出一題同知識點、比原題簡單的複習題；複習的表現也會併入原題的評分。"
            points={["複習題優先從題庫挑選學生沒做過的題目", "題庫沒有合適的題目時由 AI 出題，參考解答通過測資才採用", "AI 出的題目標示「AI 出題・待審」，交給老師檢查"]}
            preview={<ReviewPreview />}
            reverse
          />
          <Highlight
            eyebrow="記得學生學過什麼"
            title="引導因人而異，不重複已經會的"
            body="AI 助理會參考學生在同一門課先前作業的表現：已經掌握的觀念不再反覆追問，較弱的觀念多留意一步。整個過程一樣只用提問引導，不直接給出本題的答案。"
            points={["回覆送出前自動檢查，程式碼過長或接近參考解答就重寫", "考試時只引導解題，不講解、不安排複習"]}
            preview={<ProfilePreview />}
          />
        </div>

        <h3 className="mt-16 text-lg font-semibold">更多為課堂準備的工具</h3>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => (
            <li key={tool.title} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <span aria-hidden className="grid size-9 place-items-center rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                <ToolIcon name={tool.icon} />
              </span>
              <h4 className="mt-4 font-semibold">{tool.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{tool.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type IconName = "languages" | "bank" | "exam" | "paste" | "materials" | "export";

const TOOLS: { icon: IconName; title: string; body: string }[] = [
  { icon: "languages", title: "五種程式語言", body: "開課時選擇 Python、C、C++、Java 或 C#。執行錯誤附上初學者看得懂的中文說明，只解釋原因、不給修正方式。" },
  { icon: "bank", title: "共用題庫", body: "內建 Python 練習題，每個知識點都有 1 到 5 星的題目。老師也能自己出題或匯入 DOMjudge 題目，參考解答通過全部測資才會存檔。" },
  { icon: "exam", title: "考試模式", body: "全螢幕作答，切換分頁、視窗或離開全螢幕都會記錄，達到老師設定的次數就鎖定作答；時間到自動送出。" },
  { icon: "paste", title: "自己打出來的程式", body: "編輯器禁止貼上並記錄編輯歷程，瞬間出現大段程式碼會標記給老師。語法提示可依作業開關。" },
  { icon: "materials", title: "課程參考資料", body: "老師加入講義文字或影片、網頁連結，學生解題時隨手查閱，AI 助理引導時也會參考。" },
  { icon: "export", title: "成績匯出", body: "勾選作業、題目與欄位，下載 Excel 可以直接開啟的 CSV。" },
];

function Highlight({
  eyebrow,
  title,
  body,
  points,
  preview,
  reverse = false,
}: {
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  preview: ReactNode;
  reverse?: boolean;
}) {
  return (
    <article className="grid items-center gap-8 rounded-3xl border border-zinc-200 bg-zinc-50/60 p-6 sm:p-8 lg:grid-cols-2 lg:gap-12 dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className={reverse ? "lg:order-2" : undefined}>
        <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">{eyebrow}</p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
        <p className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400">{body}</p>
        <ul className="mt-5 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
          {points.map((point) => (
            <li key={point} className="flex gap-2.5">
              <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-indigo-600 dark:text-indigo-400">
                <path fill="currentColor" d="M8.1 13.6 4.6 10l-1.2 1.2 4.7 4.7 9-9-1.2-1.2z" />
              </svg>
              {point}
            </li>
          ))}
        </ul>
      </div>
      {preview}
    </article>
  );
}

/** Illustrative frame around a static preview; hidden from assistive technology. */
function PreviewCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div aria-hidden className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg shadow-indigo-900/5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 text-xs text-zinc-500 dark:border-zinc-800">
        <span>{label}</span>
        <span>示意畫面</span>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  );
}

const MASTERY_STYLE = {
  已掌握: { bar: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-300", width: "w-full" },
  發展中: { bar: "bg-sky-500", text: "text-sky-700 dark:text-sky-300", width: "w-2/3" },
  需要加強: { bar: "bg-amber-500", text: "text-amber-700 dark:text-amber-300", width: "w-1/3" },
  尚未練習: { bar: "bg-zinc-300 dark:bg-zinc-700", text: "text-zinc-500", width: "w-0" },
} as const;

const SAMPLE_MASTERY: { concept: string; level: keyof typeof MASTERY_STYLE }[] = [
  { concept: "變數與指定", level: "已掌握" },
  { concept: "條件判斷 if", level: "已掌握" },
  { concept: "for 迴圈與 range", level: "發展中" },
  { concept: "累加與計數", level: "需要加強" },
  { concept: "串列 list", level: "尚未練習" },
];

function MasteryPreview() {
  return (
    <PreviewCard label="我的學習地圖">
      <ul className="space-y-3 text-sm">
        {SAMPLE_MASTERY.map(({ concept, level }) => {
          const style = MASTERY_STYLE[level];
          return (
            <li key={concept}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-medium text-zinc-800 dark:text-zinc-100">{concept}</span>
                <span className={`text-xs font-medium ${style.text}`}>{level}</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div className={`h-1.5 rounded-full ${style.bar} ${style.width}`} />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">建議複習：累加與計數</p>
    </PreviewCard>
  );
}

function ReviewPreview() {
  return (
    <PreviewCard label="AI 助理（自學模式）">
      <div className="space-y-3 text-[13px] leading-relaxed">
        <p className="w-fit max-w-[95%] rounded-2xl rounded-bl-md bg-zinc-100 px-3 py-2 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
          我們先看一個和題目無關的例子：
          <code className="mt-1.5 block whitespace-pre rounded-md bg-zinc-950 px-2.5 py-1.5 font-mono text-[12px] text-zinc-200">{"count = 0\nfor c in \"banana\":\n    if c == \"a\":\n        count += 1"}</code>
          <span className="mt-1.5 block">跑完之後 count 會是多少？</span>
        </p>
        <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-indigo-600 px-3 py-2 text-white">3！每遇到一個 a 就加 1。</p>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 dark:border-indigo-500/30 dark:bg-indigo-500/10">
          <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">複習題・累加與計數</p>
          <p className="mt-0.5 text-zinc-700 dark:text-zinc-200">統計成績中及格的人數（★★）</p>
        </div>
      </div>
    </PreviewCard>
  );
}

function ProfilePreview() {
  return (
    <PreviewCard label="AI 助理參考的學習紀錄">
      <dl className="space-y-4 text-sm">
        <div>
          <dt className="text-xs font-medium text-emerald-700 dark:text-emerald-300">已掌握，不再追問</dt>
          <dd className="mt-1.5 flex flex-wrap gap-1.5">
            <Chip tone="emerald">讀取輸入 input</Chip>
            <Chip tone="emerald">條件判斷 if</Chip>
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-amber-700 dark:text-amber-300">先前較弱，多留意</dt>
          <dd className="mt-1.5 flex flex-wrap gap-1.5">
            <Chip tone="amber">while 迴圈</Chip>
            <Chip tone="amber">除錯與邊界情況</Chip>
          </dd>
        </div>
      </dl>
      <p className="mt-4 w-fit max-w-[95%] rounded-2xl rounded-bl-md bg-zinc-100 px-3 py-2 text-[13px] leading-relaxed text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
        輸入的部分你已經很熟了。這次迴圈什麼時候該停下來？n 是 0 的時候會發生什麼事？
      </p>
    </PreviewCard>
  );
}

function Chip({ tone, children }: { tone: "emerald" | "amber"; children: ReactNode }) {
  const style =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200"
      : "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200";
  return <span className={`rounded-full px-2.5 py-1 text-xs ${style}`}>{children}</span>;
}

function ToolIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    languages: "M8 6 2 12l6 6 1.4-1.4L4.8 12l4.6-4.6zm8 0-1.4 1.4 4.6 4.6-4.6 4.6L16 18l6-6z",
    bank: "M4 4h11v2H4zm0 4h16v2H4zm0 4h16v2H4zm0 4h11v2H4z",
    exam: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7z",
    paste: "M3 17.2V21h3.8l11-11-3.8-3.8zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8z",
    materials: "M6 2h9l5 5v15H6zm8 1.5V8h4.5zM8 12h10v1.5H8zm0 4h10v1.5H8z",
    export: "M12 3 7 8h3.5v6h3V8H17zM5 18h14v2H5z",
  };
  return (
    <svg viewBox="0 0 24 24" className="size-5">
      <path fill="currentColor" d={paths[name]} />
    </svg>
  );
}
