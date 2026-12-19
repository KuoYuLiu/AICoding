import { signIn } from "@/auth";
import { Brand } from "@/components/brand";
import { LandingFeatures } from "@/components/landing-features";
import { LegalLinks } from "@/components/legal-page";

/** The signed-out home page: what the platform does, and Google sign-in. */
export function Landing() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-white/80 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Brand />
          <nav aria-label="首頁導覽" className="flex items-center gap-1 text-sm">
            <a href="#how" className="hidden rounded-md px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 sm:inline dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100">
              怎麼學
            </a>
            <a href="#features" className="hidden rounded-md px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 sm:inline dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100">
              平台特色
            </a>
            <a href="#teachers" className="hidden rounded-md px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 sm:inline dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100">
              給老師
            </a>
            <SignInButton variant="compact" />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_20%_-10%,rgba(99,102,241,0.18),transparent),radial-gradient(40rem_24rem_at_90%_10%,rgba(14,165,233,0.14),transparent)] dark:bg-[radial-gradient(60rem_30rem_at_20%_-10%,rgba(99,102,241,0.25),transparent),radial-gradient(40rem_24rem_at_90%_10%,rgba(14,165,233,0.15),transparent)]"
          />
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:pb-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/70 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                <span aria-hidden className="size-1.5 rounded-full bg-indigo-500" />
                給程式設計初學者的 AI 學習夥伴
              </p>
              <h1 className="mt-5 text-4xl font-semibold leading-[1.15] tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
                自己想出來的程式，
                <br />
                <span className="bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-sky-300">才是真的學會。</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
                AI 助理不直接給答案，而是像家教一樣一步步提問，陪你理解題目、找到語法、組合出自己的解法。老師看見的不只是對錯，而是你的思考過程。
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <SignInButton variant="hero" />
                <a href="#how" className="rounded-lg px-4 py-3 text-center text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800">
                  看看怎麼學 ↓
                </a>
              </div>
              <p className="mt-4 text-xs text-zinc-500">任何 Google 帳號都能登入；第一次登入時輸入老師公布的課程代碼即可加入課程。</p>
            </div>
            <ProductPreview />
          </div>
        </section>

        {/* How it works */}
        <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-y border-zinc-200 bg-white py-16 sm:py-20 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <h2 id="how-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              一題一題，把想法變成程式
            </h2>
            <p className="mt-2 max-w-2xl text-zinc-600 dark:text-zinc-400">從讀懂題目到寫出程式，每一步都有 AI 助理用問題陪你想清楚。</p>
            <ol className="mt-10 grid gap-5 md:grid-cols-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative rounded-2xl border border-zinc-200 bg-zinc-50/60 p-5 dark:border-zinc-800 dark:bg-zinc-900">
                  <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-sm font-semibold text-white">{index + 1}</span>
                  <h3 className="mt-4 font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <LandingFeatures />

        {/* Rubric */}
        <section aria-labelledby="rubric-title" className="border-y border-zinc-200 bg-white py-16 sm:py-20 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <h2 id="rubric-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                評量的是思考，不只是答案
              </h2>
              <p className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400">
                作答結束後，AI 評分員依五個面向閱讀完整的作答紀錄，每個等級都附上對話中的證據。老師確認後才公佈，學生看到的是具體、可以改進的回饋。
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {DIMENSIONS.map((dimension) => (
                <li key={dimension.name} className="last:sm:col-span-2 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="font-medium">{dimension.name}</span>
                    {dimension.tag && <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">{dimension.tag}</span>}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{dimension.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Teachers */}
        <section id="teachers" aria-labelledby="teachers-title" className="scroll-mt-16 border-t border-zinc-200 bg-zinc-900 py-16 text-zinc-100 sm:py-20 dark:border-zinc-800 dark:bg-black">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <h2 id="teachers-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              給老師：把時間留給真正需要的學生
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TEACHER_FEATURES.map((feature) => (
                <li key={feature.title}>
                  <h3 className="font-semibold text-white">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{feature.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-8 text-xs text-zinc-500 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 程式問思・AI 問思學院 · 給程式設計初學者的 AI 輔助學習平台</p>
          <p>登入即表示你同意平台記錄作答過程（程式碼編輯與 AI 對話），供老師評量學習使用。</p>
          <LegalLinks />
        </div>
      </footer>
    </div>
  );
}

const STEPS = [
  { title: "讀懂題目", body: "先用自己的話說出輸入與輸出，手算幾個例子，確定真的懂了再動手。" },
  { title: "找到語法", body: "卡住時，AI 助理用提問帶你想到需要的語法，而不是直接貼上答案。" },
  { title: "執行與測試", body: "在瀏覽器裡寫程式、立即執行；錯誤訊息有初學者看得懂的中文說明。" },
  { title: "回顧與反思", body: "通過測資後，和 AI 一起回顧解法，想想還能怎麼改進。" },
];

const DIMENSIONS = [
  { name: "題目理解", tag: "Claim", body: "能說清楚題目要什麼、輸入輸出與邊界情況。" },
  { name: "找尋解答語法", tag: "Evidence", body: "能找到並說明解題需要的語法與工具。" },
  { name: "組合解題邏輯", tag: "Reasoning", body: "能把步驟串成正確、有條理的解法。" },
  { name: "語法理解", tag: "", body: "理解自己寫的每一行程式在做什麼。" },
  { name: "學習反饋", tag: "", body: "完成後能回顧、解釋並延伸自己的解法。" },
];

const TEACHER_FEATURES = [
  { title: "開課與名單", body: "匯入學號與姓名，公布課程代碼，學生用 Google 帳號自行加入；可以加入助教一起審核。" },
  { title: "可調整的 AI 助理", body: "每門課可以調整 AI 助理與評分的 prompt；平台的安全規則一律優先，回覆送出前自動檢查是否洩漏解答。" },
  { title: "AI 初評、老師定案", body: "每份作答附上證據與評語，老師修改、確認後才公佈，每次改分都留下紀錄。" },
  { title: "掌握學習狀況", body: "看到每位學生的對話、編輯歷程與異常貼上，全班的知識點掌握度，以及 AI 用量。" },
];

function SignInButton({ variant }: { variant: "hero" | "compact" }) {
  return (
    <form
      action={async () => {
        "use server";
        await signIn("google");
      }}
    >
      <button
        type="submit"
        className={
          variant === "hero"
            ? "flex w-full items-center justify-center gap-3 rounded-lg bg-zinc-900 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-700 sm:w-auto dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            : "ml-1 flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        }
      >
        <GoogleIcon />
        {variant === "hero" ? "使用 Google 帳號登入" : "登入"}
      </button>
    </form>
  );
}

/** A static picture of the solving screen: a Socratic exchange next to the student's code. */
function ProductPreview() {
  return (
    <div aria-hidden className="relative">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-indigo-500/20 via-sky-400/10 to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-indigo-900/5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-1.5 border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
          <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <span className="ml-3 text-xs text-zinc-500">從 1 加到 n</span>
        </div>
        <div className="grid sm:grid-cols-[1fr_1.1fr]">
          <div className="whitespace-pre border-b border-zinc-200 bg-zinc-950 p-4 font-mono text-[12.5px] leading-6 text-zinc-300 sm:border-r sm:border-b-0 dark:border-zinc-800">
            <p>
              <span className="text-zinc-500">1</span>  n = <span className="text-sky-300">int</span>(<span className="text-sky-300">input</span>())
            </p>
            <p>
              <span className="text-zinc-500">2</span>  total = <span className="text-amber-300">0</span>
            </p>
            <p>
              <span className="text-zinc-500">3</span>  <span className="text-fuchsia-300">for</span> i <span className="text-fuchsia-300">in</span> <span className="text-sky-300">range</span>(<span className="text-amber-300">1</span>, n):
            </p>
            <p>
              <span className="text-zinc-500">4</span>      total += i
            </p>
            <p>
              <span className="text-zinc-500">5</span>  <span className="text-sky-300">print</span>(total)
            </p>
            <div className="mt-4 whitespace-normal rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 font-sans text-xs text-rose-200">範例 1 答案錯誤：預期 15，得到 10</div>
          </div>
          <div className="space-y-3 p-4 text-[13px] leading-relaxed">
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-indigo-600 px-3 py-2 text-white">為什麼我少了 5？</p>
            <p className="w-fit max-w-[95%] rounded-2xl rounded-bl-md bg-zinc-100 px-3 py-2 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
              好問題！試著列出 <code className="font-mono">range(1, 5)</code> 會產生哪些數字？最後一個是幾？
            </p>
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-indigo-600 px-3 py-2 text-white">1、2、3、4……原來不包含 5！</p>
            <p className="w-fit max-w-[95%] rounded-2xl rounded-bl-md bg-zinc-100 px-3 py-2 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">沒錯 👍 那要怎麼讓迴圈也算到 n 呢？</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-4">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
