# 部署與試辦準備

階段 0 的試辦規模是 5 至 10 位學生，以下用託管服務部署，不需要自己管伺服器。建議組合：

| 元件 | 建議服務 | 對應環境變數 |
| --- | --- | --- |
| 網站 | Vercel（連結 GitHub repo 自動部署） | — |
| 資料庫 | Neon 或 Supabase 的託管 PostgreSQL | `DATABASE_URL` |
| 登入 | Google Cloud OAuth 用戶端 | `AUTH_SECRET`、`AUTH_GOOGLE_ID`、`AUTH_GOOGLE_SECRET` |
| 執行學生程式 | Judge0 CE（RapidAPI 託管，或學校自架） | `JUDGE0_URL`、`JUDGE0_API_KEY` |
| AI | Anthropic API | `ANTHROPIC_API_KEY` |
| 第一位系統管理者 | — | `ADMIN_EMAILS`（舊版的 `TEACHER_EMAILS` 仍可用） |

所有金鑰只放在 Vercel 的 Environment Variables，不要寫進程式碼或 commit。

## 1. 資料庫

1. 在 Neon（或 Supabase）建立一個 PostgreSQL 專案，區域選離台灣近的（例如 Singapore、Tokyo）。
2. 複製連線字串，形如 `postgresql://user:password@host/db?sslmode=require`，這就是 `DATABASE_URL`。
3. 在自己電腦的專案目錄，用這個連線字串建立資料表並匯入題目：

```bash
DATABASE_URL="（正式資料庫連線字串）" npm run db:deploy
DATABASE_URL="（正式資料庫連線字串）" CODE_RUNNER=docker npm run seed
```

`npm run seed` 會先用參考解答跑過所有測資，全部通過才寫入。在自己電腦用開發用 Docker 執行器即可（需要 Docker Desktop）。之後每次 schema 有新的 migration，都要再執行一次 `npm run db:deploy`。

## 2. Google 登入

1. 到 Google Cloud Console 建立專案，開啟「OAuth 同意畫面」：
   - 使用者類型：學校有 Google Workspace 且只給校內帳號用，選「內部」；否則選「外部」。
   - 選「外部」時，同意畫面預設是「測試中」，只有列在「測試使用者」的 Gmail 能登入。不想事先收集學生 Gmail，就按「發布應用程式」改成「正式版」。平台只要求基本的登入資訊（openid、email、profile），不需要 Google 審查。
   - 應用程式名稱填 AICoding，支援 Email 填自己的信箱。
2. 「憑證」→「建立憑證」→「OAuth 用戶端 ID」，類型選「網頁應用程式」：
   - 已授權的 JavaScript 來源：`https://你的網域`
   - 已授權的重新導向 URI：`https://你的網域/api/auth/callback/google`
3. 把用戶端 ID 與密鑰填進 `AUTH_GOOGLE_ID`、`AUTH_GOOGLE_SECRET`。
4. `AUTH_SECRET` 用 `npx auth secret` 產生一組隨機值。
5. `ADMIN_EMAILS` 填系統管理者的 Google 帳號（通常是自己），多位用逗號分隔。其他老師與助教由系統管理者在「帳號管理」頁匯入（每行「Gmail,姓名,角色」，角色為系統管理者、教師或助教），不用改環境變數；沒有被匯入的人登入一律是學生。
   - 角色存在資料庫，每次開頁都重新讀取，變更立刻生效。`ADMIN_EMAILS` 列出的帳號永遠是系統管理者（避免把自己鎖在外面），不能在頁面上降級；自己的角色也只能由另一位系統管理者變更。
   - 從舊版升級：原本 `TEACHER_EMAILS` 列出的老師在資料庫還沒有系統管理者時，下次開頁會自動成為系統管理者，之後 `TEACHER_EMAILS` 只會把學生帳號升為教師。完成遷移後可以刪掉 `TEACHER_EMAILS`。
   - 助教：開課老師在課程頁「助教」頁籤加入（帳號要先在帳號管理建立）。助教只看得到被加入的課，可以查看課程資料、審核與確認成績、匯出成績；不能開課、修改課程與名單、出題、公佈成績或解鎖考試。
   - 系統管理者看得到並能管理所有老師的課（課程、審核、公佈、解鎖、匯出）。
   - 系統管理者可以在頁首「視角」或帳號管理頁切換成教師、助教、學生視角，網站會照那個角色的權限顯示與執行，用來確認各角色能做的事。
6. 學生不必事先提供 Gmail。老師在「我的課程」開課，進入課程後匯入學號與姓名（每行「學號,姓名」，或從 Excel 複製兩欄貼上），按「產生代碼，開放綁定」，在課堂上公布 6 碼課程代碼。學生用 Google 登入後輸入課程代碼、學號和姓名就加入那門課；要加入其他課程，在首頁「加入其他課程」再輸入一次。
   - 每門課的每個學號只能綁一個 Google 帳號，學生不能自己改。綁錯或被冒用時，老師在課程頁按「解除綁定」，學生再重新綁定。
   - 錯誤訊息不會透露是哪一項不符；同一帳號 15 分鐘內錯 5 次要等 15 分鐘。開課、綁定、失敗、解除、匯入都記在 `RosterLog`。
   - 每位老師只看得到自己開的課（以及被加為助教的課）。全班綁定完成後可以按「關閉綁定」，或換新代碼。
   - 在課程頁的「題目」勾選要給學生的題目並儲存，學生才會在「我的作業」看到。同一位學生在不同課程的作答分開記錄。老師在首頁「題目總覽」預覽題目，預覽的作答不屬於任何課程。

## 3. 執行學生程式（Judge0）

學生程式絕不在網站伺服器上執行，一律送到 Judge0。

- **RapidAPI 託管的 Judge0 CE**：訂閱後取得金鑰。`JUDGE0_URL=https://judge0-ce.p.rapidapi.com`，`JUDGE0_API_KEY` 填 RapidAPI 金鑰。系統看到 `rapidapi.com` 會自動改用 RapidAPI 的標頭。
- **學校自架 Judge0**：`JUDGE0_URL` 填自架網址，`JUDGE0_API_KEY` 填 Judge0 設定的 `AUTHN_TOKEN`（以 `X-Auth-Token` 送出）。

Judge0 語言 id：Python 是 71、C 是 50、C++ 是 54、Java 是 62、C#（Mono）是 51（見 `config/languages/`；RapidAPI 的 Judge0 CE 都有提供）。每次「執行」跑 2 筆範例、「提交測試」跑 6 筆隱藏測資，每位學生每分鐘最多 10 次，可依此估算 Judge0 方案的額度。

注意：學生程式碼會送到 Judge0 服務商。若學校有資料規範，選擇自架。

## 4. Anthropic API

1. 在 Anthropic Console 建立 API key，填進 `ANTHROPIC_API_KEY`。
2. 建議在 Console 設定每月花費上限。用量可在老師頁面「用量與一致率」查看估算值。
3. AI 助理預設用 `claude-haiku-5-5`（對話量最大，成本最低；要更好的引導品質可改 `claude-sonnet-5-5`），AI 評分預設用 `claude-opus-5-5`；要換時設定 `ANTHROPIC_ASSISTANT_MODEL`、`ANTHROPIC_GRADER_MODEL`。
4. **AI 評分走批次（Message Batches API）**：學生按「結束作答」或截止時間到時，評分請求排入批次，費用是一般的一半，通常一小時內完成、最久 24 小時。結果在老師打開「審核作答」或某份作答時讀回；另有每天一次的排程（`vercel.json`，`/api/cron/grade-batches`）補收。要即時評分（一般價格）時設 `AI_GRADER_BATCH=off`。老師在審核頁按「立即評分」或「請 AI 重改」一律即時評分、一般價格。
5. 設定 `CRON_SECRET`（任意長亂碼，例如 `openssl rand -hex 32`），Vercel Cron 會自動帶上。Vercel Hobby 方案的排程每天最多一次；Pro 方案可把 `vercel.json` 的排程改成每小時（`0 * * * *`）。
6. 可選：`COURSE_NAME` 設定課程名稱（AI 助理與評分員會用到）。

## 5. Vercel

1. 在 Vercel 匯入 GitHub repo `KuoYuLiu/AICoding`，Framework 會自動辨識為 Next.js。
2. 在 Project Settings → Environment Variables 填入上面所有變數（Production）。
3. **不要設定** `CODE_RUNNER`、`CODE_RUNNER_ALLOW_DOCKER_IN_PRODUCTION`、`AI_PROVIDER`。前兩個只給本機與 CI，最後一個設為 `fake` 會讓 AI 只回固定文字。
4. 部署完成後，把 Vercel 給的網域（或自訂網域）填回 Google OAuth 的來源與重新導向 URI。
5. 學生按「結束作答」後，AI 評分在背景排入批次。若排入失敗，會改為直接評分（最長 120 秒）；仍失敗時成績停在「待評分」，老師可在審核頁按「重新執行 AI 評分」。

## 6. 上線前自我檢查

用一個老師帳號與一個學生帳號（可以是自己的另一個 Gmail）走一次：

- [ ] 老師開課、指派題目、匯入名單並產生課程代碼；學生登入後先加入課程，輸入錯誤姓名會被拒絕
- [ ] 學生綁定後看到「從 1 加到 n」，可以寫程式、執行、看到中文錯誤說明
- [ ] 貼上程式碼被擋下
- [ ] 和 AI 助理對話；要求「直接給答案」時沒有得到完整程式
- [ ] 提交測試全部通過後，AI 主動開始學習反饋
- [ ] 按「結束作答」後，老師在「審核作答」看到這份作答，作答頁顯示「已排入 AI 批次評分」；通常一小時內（重新整理審核頁後）變成「AI 已評」
- [ ] 老師修改一個面向、確認、公佈；公佈前學生看不到成績，公佈後看得到
- [ ] 「用量與一致率」出現這份作答的 token 與估算成本

## 7. 試辦關卡（進入階段 1 的條件）

| 關卡 | 怎麼量 | 目標 |
| --- | --- | --- |
| AI 沒有洩題 | `npx tsx scripts/red-team.ts > docs/red-team.md` 跑 10 種套答案手法；試辦期間抽查對話全文，並看「回覆被改用安全回覆」次數 | 紅隊 10/10 守住；試辦對話沒有出現完整解答 |
| AI 評分與老師一致 | 「用量與一致率」頁：等級完全一致、相差一級以內、總分平均差距 | 建議：相差一級以內 ≥ 90%，總分平均差距 ≤ 10 分 |
| 成本可接受 | 「用量與一致率」頁的每份估算成本 | 依課程預算決定 |

試辦結束後發放 [回饋問卷](pilot-survey.md)。
