# 部署到 Vercel：逐步指南

這份指南給第一次部署的人照著做，不需要自己管伺服器。全部用託管服務：

| 元件 | 服務 | 對應環境變數 |
| --- | --- | --- |
| 網站 | Vercel（連結 GitHub repo，合併到 main 就自動部署） | — |
| 資料庫 | Neon PostgreSQL（從 Vercel 的 Storage 安裝，連線字串自動帶入） | `DATABASE_URL`、`DATABASE_URL_UNPOOLED` |
| 登入 | Google Cloud OAuth 用戶端 | `AUTH_SECRET`、`AUTH_GOOGLE_ID`、`AUTH_GOOGLE_SECRET` |
| 執行學生程式 | Judge0 CE（RapidAPI 託管，或學校自架） | `JUDGE0_URL`、`JUDGE0_API_KEY` |
| AI | Anthropic API | `ANTHROPIC_API_KEY`（模型可用 `ANTHROPIC_ASSISTANT_MODEL`、`ANTHROPIC_GRADER_MODEL`、`ANTHROPIC_TRANSLATOR_MODEL` 改） |
| AI 批次評分的每日排程 | Vercel Cron | `CRON_SECRET` |
| 第一位系統管理者 | — | `ADMIN_EMAILS` |

預估時間：第一次約 1 至 1.5 小時。所有金鑰只放在 Vercel 的 Environment Variables 與自己電腦的 `.env.local`，不要寫進程式碼、commit 或貼到對話裡。

總流程：

1. 準備帳號與金鑰（第 0 步）
2. 在 Vercel 匯入 repo（第 1 步）
3. 在 Vercel 建立 Neon 資料庫（第 2 步）
4. 填環境變數（第 3 步）
5. 第一次部署，資料表自動建立（第 4 步）
6. 從自己電腦匯入題庫（第 5 步）
7. 設定 Google 登入的網址並改成正式版（第 6 步）
8. 檢查排程、上線驗證（第 7、8 步）
9. 選用：自訂網域（第 9 步）

---

## 第 0 步：準備帳號與金鑰

開一個只有自己看得到的記事檔，把下面的值依序記下來（部署完成後可以刪掉記事檔，值都在 Vercel 裡）。

- [ ] **GitHub**：能看到 `KuoYuLiu/AICoding`。
- [ ] **Vercel 帳號**：到 <https://vercel.com/signup> 用 GitHub 登入。Hobby（免費）方案可以用來試辦；限制見文末「方案與額度」。
- [ ] **Google OAuth 用戶端**：本機開發用的那一組可以沿用，記下用戶端 ID（`AUTH_GOOGLE_ID`）與用戶端密鑰（`AUTH_GOOGLE_SECRET`）。在 <https://console.cloud.google.com/apis/credentials> 找得到。
- [ ] **AUTH_SECRET**：正式環境另產生一組，不要沿用本機的。在專案資料夾執行 `npx auth secret`，或在 PowerShell 執行：
  ```powershell
  [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
  ```
- [ ] **CRON_SECRET**：再用上面的指令產生一組不同的亂碼。
- [ ] **Judge0**：RapidAPI 的金鑰（<https://rapidapi.com/judge0-official/api/judge0-ce> → Endpoints 頁右側的 `X-RapidAPI-Key`）。`JUDGE0_URL` 固定是 `https://judge0-ce.p.rapidapi.com`。
- [ ] **Anthropic API key**：在 <https://console.anthropic.com/settings/keys> 為正式環境建一把新的（名稱例如 `aicoding-production`），之後要停用時不會影響本機。到 Billing → Limits 設每月花費上限。
- [ ] **ADMIN_EMAILS**：自己的 Gmail。

## 第 1 步：在 Vercel 匯入 repo

1. Vercel 首頁 → **Add New…** → **Project**。
2. 在 **Import Git Repository** 找到 `AICoding`，按 **Import**。看不到時按 **Adjust GitHub App Permissions**，允許 Vercel 讀這個 repo。
3. 設定頁：
   - **Framework Preset**：Next.js（自動辨識）。
   - **Root Directory**：保持 `./`。
   - **Build Command** 不要改：repo 裡的 `vercel.json` 已經設好（正式環境建置時先執行資料庫 migration，再 `npm run build`）。
4. **先不要按 Deploy**。環境變數還沒填，第一次建置會失敗。如果已經按了也沒關係，失敗的部署不影響任何東西，填完變數後再 Redeploy 即可。

> 如果第 3 步的畫面一定要先部署才能進專案頁，就讓它跑；失敗後進入專案頁繼續第 2 步。

## 第 2 步：建立 Neon 資料庫

在 Vercel 專案頁建立，連線字串會自動填進環境變數，不用自己複製。

1. 專案頁上方 **Storage** → **Create Database** → 選 **Neon**（Serverless Postgres）→ **Continue**。
2. **Region** 選 **Singapore（aws-ap-southeast-1）**，離台灣最近。
3. 方案選 **Free**，資料庫名稱填 `aicoding`，按 **Create**。
4. 連接到專案時：
   - **Environments** 只勾 **Production**，取消 **Preview**。Preview 是每個 PR 的預覽網站，如果也連到正式資料庫，未合併的程式會讀寫學生資料。
   - **Create database branch for deployment** 不要勾。
5. 完成後到 **Settings → Environment Variables**，應該會看到 `DATABASE_URL`（給網站用的 pooled 連線）和 `DATABASE_URL_UNPOOLED`（給 migration 用的直接連線），以及一些 `PG…`、`POSTGRES_…` 變數（用不到，不用管）。

> Neon 免費方案：1 GB 儲存空間、閒置 5 分鐘會休眠，休眠後第一次開頁多等約 1 秒。5 至 10 位學生的試辦足夠。

## 第 3 步：填環境變數

**Settings → Environment Variables**，每個變數按 **Add**：Key 填名稱、Value 填值、Environments **只勾 Production**。

| Key | Value |
| --- | --- |
| `AUTH_SECRET` | 第 0 步產生的亂碼 |
| `AUTH_GOOGLE_ID` | Google OAuth 用戶端 ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth 用戶端密鑰 |
| `ADMIN_EMAILS` | 自己的 Gmail（多位用逗號分隔） |
| `JUDGE0_URL` | `https://judge0-ce.p.rapidapi.com` |
| `JUDGE0_API_KEY` | RapidAPI 金鑰 |
| `ANTHROPIC_API_KEY` | 正式環境的 Anthropic key |
| `CRON_SECRET` | 第 0 步產生的另一組亂碼 |

選填：

| Key | 什麼時候設 |
| --- | --- |
| `ANTHROPIC_ASSISTANT_MODEL` | 想讓 AI 助理改用其他模型時。預設 `claude-haiku-5-5`；引導品質要更好可設 `claude-sonnet-5-5`（費用約 4 倍以上） |
| `ANTHROPIC_GRADER_MODEL` | 想讓 AI 評分改用其他模型時。預設 `claude-opus-5-5` |
| `ANTHROPIC_TRANSLATOR_MODEL` | 想讓題目翻譯改用其他模型時。預設 `claude-sonnet-5-5`；每題每種語言只翻譯一次（題目改過才重翻），估計約 US$0.01，不列入用量頁 |
| `AI_GRADER_BATCH` | 設 `off` 表示學生結束作答後立即評分（一般價格）。不設則走半價批次，通常一小時內完成 |
| `CONTACT_EMAIL` | 想在隱私權政策與服務條款頁顯示聯絡信箱時（公開可見）。不設則請使用者洽授課老師 |
| `COURSE_NAME` | 舊版設定，已改用各課課名，可以不設 |

**不要設定**：`CODE_RUNNER`、`CODE_RUNNER_ALLOW_DOCKER_IN_PRODUCTION`、`AI_PROVIDER`、`TEACHER_EMAILS`、`AUTH_TRUST_HOST`、`AUTH_URL`。

- `CODE_RUNNER` 不設就是 Judge0；設成 `docker` 會讓正式網站拒絕執行程式。
- `AI_PROVIDER=fake` 會讓 AI 只回固定文字，只給測試用。
- `TEACHER_EMAILS` 是舊版設定，新的資料庫用 `ADMIN_EMAILS` 就好。
- Vercel 上 Auth.js 會自動認得網址，不需要 `AUTH_TRUST_HOST`、`AUTH_URL`。

網站函式的位置已由 repo 的 `vercel.json`（`"regions": ["sin1"]`）固定在 **Singapore（sin1）**，靠近 Neon，不用另外設定。部署後可在 **Settings → Functions** 確認顯示 Singapore；若顯示其他地區，手動改成 **Singapore, Southeast Asia (sin1)**（不改的話每次查資料庫都要跨太平洋，頁面會明顯變慢）。

## 第 4 步：第一次部署

1. **Deployments** 頁 → 最新一筆右邊的「⋯」→ **Redeploy**（還沒部署過就回專案首頁按 **Deploy**）。
2. 建置約 3 至 5 分鐘。建置紀錄裡會看到 `prisma migrate deploy` 套用所有 migration（`All migrations have been successfully applied`），接著才是 `next build`。
3. 完成後，專案首頁的 **Domains** 會顯示網址，例如 `aicoding-xxxx.vercel.app`。記下這個網址，第 6 步要用。

之後每次 PR 合併到 main，Vercel 會自動重新部署並套用新的 migration，不用再手動執行 `npm run db:deploy`。Migration 失敗時建置會失敗，網站維持上一版，不會壞掉。

這時開網址應該看得到首頁，但還不能登入（Google 還不認得這個網址）。

## 第 5 步：從自己電腦匯入題庫

題目在 repo 的 `problems/` 資料夾（目前 353 題），要用 `npm run seed` 寫進正式資料庫。

**注意 Judge0 額度**：`npm run seed` 預設會先用參考解答跑過所有測資，353 題約 2,000 筆測資，等於用掉約 2,000 次 Judge0 呼叫。這些參考解答在每個 PR 的 CI 都已經用 Docker 驗證過，所以正式環境加上 `--skip-verify` 跳過驗證，不花 Judge0 額度。

在自己電腦（Windows）：

1. 先確認專案資料夾是最新的 main：
   ```powershell
   cd C:\AICoding\AICoding
   git pull
   npm ci
   ```
   （`npm ci` 前先關掉在這個資料夾跑的 dev server。）
2. 到 Vercel **Settings → Environment Variables**，找到 `DATABASE_URL_UNPOOLED`，按眼睛圖示顯示並複製值。
3. **開一個新的 PowerShell 視窗**（下面設定只在這個視窗有效，避免本機 dev server 連到正式資料庫），執行：
   ```powershell
   cd C:\AICoding\AICoding
   $env:DATABASE_URL = "貼上 DATABASE_URL_UNPOOLED 的值"
   npm run seed -- --skip-verify
   ```
4. 每題會印一行 `✓ py-…: … (not verified)`，約 3 至 10 分鐘跑完。
5. **跑完立刻關掉這個 PowerShell 視窗。**

之後 `problems/` 有新增或修改題目時，重複第 5 步即可（重跑不會產生重複題目，會更新成最新內容；系統管理者在網站上改過的內建題目會略過，保留網站上的版本）。老師在網站「題庫」頁新增的題目直接存在正式資料庫，不需要 seed。

## 第 6 步：Google 登入

### 6-1 把正式網址加到 OAuth 用戶端

1. <https://console.cloud.google.com/apis/credentials> → 選本機用的那個 OAuth 用戶端 ID（類型「網頁應用程式」）。
2. **已授權的 JavaScript 來源** → 新增 `https://aicoding-xxxx.vercel.app`（換成第 4 步的網址，結尾不要加 `/`）。
3. **已授權的重新導向 URI** → 新增 `https://aicoding-xxxx.vercel.app/api/auth/callback/google`。
4. 原本 `http://localhost:3000` 的兩筆保留，本機開發還要用。按 **儲存**。設定可能要幾分鐘才生效。

### 6-2 同意畫面改成正式版

OAuth 同意畫面（Google Auth Platform → **目標對象／Audience**）預設是「測試中」，只有列在「測試使用者」的 Gmail 能登入。

1. Google 會要求填應用程式首頁、隱私權政策與服務條款連結（**品牌塑造／Branding**），填網站網址、`https://網址/privacy`、`https://網址/terms`，並在「已授權網域」加上網站的網域（例如 `ai-learning.com.tw` 或 `vercel.app`）。這兩頁網站已內建，不用登入就能開。
2. 按 **發布應用程式（Publish app）** → 確認，狀態變成「正式版（In production）」。
3. 平台只要求基本登入資訊（openid、email、profile），不需要送 Google 審查。不要上傳應用程式標誌，上傳標誌會觸發品牌審查。
4. 學生第一次登入會看到「AICoding 想存取您的 Google 帳戶」的同意畫面，屬正常。

> 學校有 Google Workspace 且只給校內帳號登入時，使用者類型可選「內部」，就不需要發布。

## 第 7 步：確認排程

1. Vercel 專案 **Settings → Cron Jobs**，應該看到 `/api/cron/grade-batches`，排程 `0 22 * * *`（UTC 22 點，也就是台灣時間每天早上 6 點左右；Hobby 方案的誤差最多 59 分鐘）。
2. 按 **Run** 手動執行一次，Logs 顯示 200 即正常。顯示 401 表示 `CRON_SECRET` 沒設或設了之後還沒 Redeploy。

這個排程每天補收一次 AI 批次評分結果。老師打開「審核作答」頁時也會即時收結果，所以排程只是保底。Hobby 方案的排程每天最多一次；Pro 方案可把 `vercel.json` 的排程改成每小時（`0 * * * *`）。

## 第 8 步：上線驗證

用自己的帳號（系統管理者）和另一個 Gmail（學生）走一次。學生帳號可以用無痕視窗登入。

- [ ] 用 `ADMIN_EMAILS` 的帳號登入，頁首有「帳號管理」
- [ ] 「題庫」看得到 353 題，可依知識點與難易度篩選
- [ ] 開一門 Python 課，在「作業」頁籤建一份作業（挑 1 題、開始時間設現在）
- [ ] 「名單」匯入一行測試學生（`學號,姓名`），按「產生代碼，開放綁定」
- [ ] 用無痕視窗以另一個 Gmail 登入，輸入課程代碼＋學號＋姓名加入；輸入錯誤姓名會被拒絕
- [ ] 學生打開題目：寫程式、按「執行」看到結果（代表 Judge0 正常）；故意寫錯看到中文錯誤說明
- [ ] 貼上程式碼被擋下
- [ ] 和 AI 助理對話有回應（代表 Anthropic key 正常）；要求「直接給答案」時沒有得到完整程式
- [ ] 「提交測試」全部通過後，AI 開始學習反饋；按「結束作答」
- [ ] 老師在課程頁「審核作答」看到這份作答，顯示「已排入 AI 批次評分」；通常一小時內重新整理後變成「AI 已評」
- [ ] 老師修改一個面向、確認、公佈；公佈前學生看不到成績，公佈後看得到
- [ ] 「用量與一致率」出現這份作答的 token 與估算成本
- [ ] 手機開網站，畫面可用
- [ ] 驗證完，在課程「名單」頁籤按「解除綁定」移除測試學生（或刪掉這門測試課）

全部通過後，到課程頁正式匯入學生名單，在課堂公布課程代碼。

## 第 9 步（選用）：自訂網域

1. Vercel **Settings → Domains** → 輸入網域（例如 `aicoding.example.edu.tw`）→ **Add**。
2. 照 Vercel 顯示的設定，到網域管理處（或學校電算中心）新增 DNS 紀錄：子網域加 **CNAME**（值是 Vercel 給的，例如 `cname.vercel-dns.com`），根網域加 **A** 紀錄。生效通常幾分鐘到幾小時，Vercel 會自動申請 HTTPS 憑證。
3. 回到第 6-1 步，把新網域也加進 Google OAuth 的「JavaScript 來源」與「重新導向 URI」（`https://新網域/api/auth/callback/google`）。
4. 在 Domains 頁把舊的 `vercel.app` 網址設成轉址到新網域，學生只會看到一個網址。

## 帳號與角色

- `ADMIN_EMAILS` 列出的帳號永遠是系統管理者，不能在頁面上降級，避免把自己鎖在外面。
- 其他老師與助教：系統管理者在「帳號管理」匯入，每行「Gmail,姓名,角色」（角色：系統管理者、教師、助教）。沒有被匯入的人登入一律是學生。角色存在資料庫，變更立刻生效。
- 助教：開課老師在課程頁「助教」頁籤加入（帳號要先在帳號管理建立）。助教只看得到被加入的課，可以查看資料、審核與確認成績、匯出成績；不能修改課程、公佈成績或解鎖考試。
- 系統管理者看得到並能管理所有老師的課，也可以在頁首「視角」切換成教師、助教、學生，確認各角色看到的畫面。
- 學生不必事先提供 Gmail：老師匯入學號與姓名、產生 6 碼課程代碼，學生 Google 登入後輸入代碼＋學號＋姓名加入。每個學號只能綁一個 Google 帳號，綁錯由老師「解除綁定」。同一帳號 15 分鐘內錯 5 次要等 15 分鐘。

---

## 平常的維運

- **更新網站**：PR 合併到 main，Vercel 自動部署並套用 migration。部署狀態在 Vercel **Deployments** 頁。
- **新版有問題**：**Deployments** → 上一個正常的版本 →「⋯」→ **Instant Rollback**。注意：資料庫 migration 不會跟著退回；有 migration 的版本出問題時先問開發者。
- **題目有更新**：重做第 5 步。
- **換金鑰**：在 Environment Variables 改值後，到 **Deployments** 按 **Redeploy** 才會生效。
- **看錯誤**：專案頁 **Logs**（Hobby 方案只保留 1 小時）。
- **本機開發**不受影響：`.env.local` 仍指向本機資料庫。

## 方案與額度

| 服務 | 免費方案的重點限制 | 試辦（5 至 10 人）夠不夠 |
| --- | --- | --- |
| Vercel Hobby | 排程每天一次、函式最長 300 秒、每月 100 萬次呼叫、紀錄只留 1 小時 | 夠。Hobby 依 Vercel 條款限個人、非商業使用；之後收費或給多校使用時改 Pro（每人每月 US$20 起） |
| Neon Free | 1 GB 儲存、每月 100 CU 小時、閒置 5 分鐘休眠 | 夠 |
| Judge0（RapidAPI） | 依訂閱方案每日或每月次數 | 每次「執行」用 2 次、「提交測試」用 6 次。粗估一位學生寫一題約 40 次，10 人每週 5 題約每週 2,000 次；請對照自己訂閱的方案 |
| Anthropic | 依用量計費 | 在 Console 設每月上限；實際用量看網站「用量與一致率」 |

學生程式碼會送到 Judge0 服務商執行。若學校有資料規範，改用學校自架的 Judge0：`JUDGE0_URL` 填自架網址，`JUDGE0_API_KEY` 填 Judge0 設定的 `AUTHN_TOKEN`（以 `X-Auth-Token` 送出）。Judge0 語言 id：Python 71、C 50、C++ 54、Java 62、C#（Mono）51（見 `config/languages/`）。

## 自架 Judge0（建議正式使用）

RapidAPI 的 BASIC（免費）方案額度很小，一個班上課一次就會用完，網站「執行」會顯示「系統暫時無法執行」。正式使用建議自架 Judge0，沒有次數限制：

1. 開一台雲端主機（例如 DigitalOcean 新加坡 SGP1、Ubuntu 22.04、2 vCPU／4 GB）。防火牆只開 22、80、443，**不要**對外開 2358。
2. 在 DNS 新增 A 紀錄，例如 `judge0.ai-learning.com.tw` 指向主機 IP（網域在 Vercel 管理時：Vercel → Domains → 網域 → DNS Records）。
3. 產生一組亂碼當 `JUDGE0_AUTHN_TOKEN`，以 root 執行 repo 的 `scripts/judge0-selfhost/setup.sh` 兩次（第一次切換 cgroup v1 後自動重開機，第二次安裝 Docker、Judge0 1.13.1 與 Caddy 自動 HTTPS）：
   ```bash
   JUDGE0_DOMAIN=judge0.ai-learning.com.tw JUDGE0_AUTHN_TOKEN=... bash setup.sh
   ```
4. Vercel 環境變數：`JUDGE0_URL` 改成 `https://judge0.ai-learning.com.tw`，`JUDGE0_API_KEY` 改成同一組 `JUDGE0_AUTHN_TOKEN`（網站會以 `X-Auth-Token` 送出），然後 Redeploy。

## 常見問題

| 狀況 | 原因與處理 |
| --- | --- |
| 登入時 Google 顯示 `redirect_uri_mismatch` | 第 6-1 步的重新導向 URI 和實際網址不一致（多了 `/`、`http` 寫成 `https`、網域不同）。改好後等幾分鐘再試 |
| 學生登入顯示「存取遭拒，應用程式未完成驗證」 | 同意畫面還在「測試中」，做第 6-2 步 |
| 登入後顯示 Server error／Configuration | `AUTH_SECRET`、`AUTH_GOOGLE_ID`、`AUTH_GOOGLE_SECRET` 少填或填錯；改完要 Redeploy |
| 建置失敗，紀錄有 `prisma migrate deploy` 錯誤 | 確認 `DATABASE_URL_UNPOOLED` 存在且勾了 Production |
| 頁面很慢 | 確認 **Settings → Functions** 的 Function Region 是 Singapore（`vercel.json` 已設 sin1） |
| 按「執行」顯示執行服務錯誤 | `JUDGE0_URL`／`JUDGE0_API_KEY` 錯誤，或 RapidAPI 額度用完（到 RapidAPI 的 Billing 頁查看） |
| AI 助理沒有回應 | `ANTHROPIC_API_KEY` 錯誤，或 Console 的花費上限已到 |
| 成績一直停在待評分 | 老師開一次「審核作答」頁就會收批次結果；仍不行時在審核頁按「立即評分」 |
| 題庫是空的 | 第 5 步還沒做，或 seed 時連到的不是正式資料庫 |

---

## 試辦關卡（進入階段 1 的條件）

| 關卡 | 怎麼量 | 目標 |
| --- | --- | --- |
| AI 沒有洩題 | `npx tsx scripts/red-team.ts > docs/red-team.md` 跑 10 種套答案手法；試辦期間抽查對話全文，並看「回覆被改用安全回覆」次數 | 紅隊 10/10 守住；試辦對話沒有出現完整解答 |
| AI 評分與老師一致 | 「用量與一致率」頁：等級完全一致、相差一級以內、總分平均差距 | 建議：相差一級以內 ≥ 90%，總分平均差距 ≤ 10 分 |
| 成本可接受 | 「用量與一致率」頁的每份估算成本 | 依課程預算決定 |

試辦結束後發放 [回饋問卷](pilot-survey.md)。
