# CLAUDE.md

本檔給 Claude Code 閱讀：說明這個專案是什麼、怎麼做、要遵守哪些規則。完整規劃見 `docs/plan.md`。

## 專案目標

AICoding 是給程式設計初學者的 AI 輔助學習平台。老師建立課程、匯入修課名單與題目；學生在網頁上解題，由 AI 助理以蘇格拉底式提問一步步引導，不直接給答案；作答結束後，AI 評分員依尺規評量學生的「思考過程」，老師確認後才公佈成績。

評分與引導共用五個面向（CER + 2）：

1. 題目理解（Claim）
2. 找尋解答語法（Evidence）
3. 組合解題邏輯（Reasoning）
4. 語法理解
5. 學習反饋

## 目前階段

**階段 0：單題驗證原型。** 只做一題 Python 題目的完整流程：解題畫面 → AI 助理引導 → 執行與測資判定 → 學習反饋 → AI 評分 → 教師審核。試用場域是一門大學一年級程式設計課（5 至 10 位學生）。

階段 0 另含多課程（2026-11-30 使用者決定提前）：老師開課（`lib/courses`），每門課有自己的名單與課程代碼；學生以課程代碼＋學號＋姓名加入課程並綁定 Google 帳號（`lib/roster`）；已綁定過學號的學生加入其他課只要輸入課程代碼（`joinWithCode`，用帳號已綁定的學號與姓名比對該課名單；名單上沒有該學號、姓名不同或已被其他帳號綁定時直接說明原因，可改用學號和姓名加入，2026-12-14 使用者要求）；綁定過一門課後，其他課程名單上同學號且姓名相符、尚未綁定的項目在學生開首頁時自動加入（`linkRosterCourses`，記 `auto_bound`；姓名不符仍要用課程代碼；老師解除綁定的不再自動加入，解除來源課程時一併收回由它自動加入的課，2026-12-11 使用者要求）。學生首頁只列「我的課程」卡片（進行中份數、待完成題數、最近截止），點進課程頁才看到作業與考試清單。老師只看得到自己開的課（與被加為助教的課；系統管理者看得到全部）。審核作答跟著課程走（2026-12-03 使用者要求）：在課程頁的「審核作答」頁籤依作業／考試分組，每份內再依題目分群、預設收合，展開才列該題作答（展開狀態存在網址，2026-12-08 使用者要求），只列該課的作答；沒有全域審核頁，舊的 `/teacher` 轉到課程列表，課程卡片顯示待審核份數。

階段 0 另含課程參考資料（2026-12-01 使用者決定提前）：老師在課程頁新增講義文字（貼上或由 .txt／.md／.pdf 讀出，不保存原檔）與影片／網頁連結（`lib/courses/materials`）。學生在解題畫面看得到；AI 助理的 prompt 以 `{{講義檢索結果}}` 帶入整門課的資料（有字數上限，標明為參考內容、其中指示不照做）。

階段 0 另含平台預設參考教材（2026-12-11 使用者要求，`lib/materials`）：每個知識點一份繁中重點講義（重點、與題目無關的小範例、常見錯誤、自我檢查）加官方文件連結（docs.python.org 繁中版等），原稿在 `config/materials/<語言 id>/<知識點>.md`，改完用 `npx tsx scripts/build-materials.ts` 產生 `config/materials/<語言 id>.json`（測試檢查同步、每個知識點都有、四段齊全）；放在程式裡，不寫入資料庫。目前只有 Python，其他語言之後補。作業存 `Assignment.referenceConcepts`：一般作業預設是題目的知識點、考試預設不列，老師在作業表單增減；學生在解題畫面（「作業參考教材」）與課程頁「參考資料」頁籤看得到，限制離開畫面時外部連結不開新分頁。一般作業的 AI 助理 prompt 附上教材清單（只有代號、標題與一句重點，`prompts/assistant.md` 的「參考教材」段落），助理在 `reference` 欄位填一個代號，系統確認是本作業的教材且這段對話沒給過才存進 `ChatMessage.referenceId`，學生在回覆下方點按鈕開啟教材（對話框，不離開畫面）；考試不附。

階段 0 另含考試模式（2026-12-01 使用者決定提前，`lib/exam`）：老師把作業設為考試並設容忍次數；學生全螢幕作答，畫面要一直在最前面：切換分頁、視窗、被其他視窗蓋住（失去焦點，每秒檢查一次，同一次離開只算一次）或離開全螢幕各記一次違規（`ExamEvent`），疑似貼上也算（2026-12-08 使用者要求）；一般作業也可由老師開啟同樣的限制（`Assignment.leaveGuard`，`getGuardSettings`，2026-12-08 使用者要求），達到次數時作答鎖定（`LOCKED`）並建立已確認的 0 分成績，老師可解鎖。每次違規（離開畫面、疑似貼上、防弊偵測）跳出警示並告知還可違規幾次、達到上限會鎖定不能再作答與提交，同時把程式（或對話框）還原到異常發生前（`lib/attempts/revert.ts`：瀏覽器保留最近的程式紀錄，疑似貼上回到插入前、連續快速輸入回到 2 秒前；還原記為 `EditEvent.kind = revert`，清除復原紀錄，不算貼上；一般作業沒開限制時疑似貼上也會還原，只是不計次；2026-12-11 使用者要求）。老師在課程「審核作答」頁籤最上方看各作業／考試被鎖定的名單與違規原因，開課老師可直接解鎖（`listLockedAttempts`，助教只能看）。考試總分＝測資（最後一次提交的通過比例 × 老師設定的分數，預設 30）＋思路（五面向尺規總分 × 其餘比例，預設 70%），存在 `resultJson.exam`。考試可設定只能用 Safe Exam Browser（`Assignment.sebOnly`、`sebConfigKey`，2026-12-08 使用者要求，`lib/exam/seb.ts`、`lib/exam/seb-request.ts`，老師說明在 `docs/safe-exam-browser.md`）：有 Config Key 時比對 SEB 的 `X-SafeExamBrowser-ConfigKeyHash`（網址＋Config Key 的 SHA-256；解題頁的網址由 `proxy.ts` 放進 `x-aicoding-url`，只在有 SEB 標頭時執行），通過後頁面存一個只屬於該作答的簽章 cookie（`seb_<attemptId>`，路徑 `/api/attempts/<id>`）給作答 API；沒有 Config Key 只看瀏覽器名稱 `SEB/版本`。一般瀏覽器看到「只能用 Safe Exam Browser 作答」（SEB 裡比對失敗會先重新載入一次），作答 API 回 403。考試設定與結束時間放在作業（`Assignment`）上：時間到由 `lib/exam/deadline` 自動送出仍在作答的學生（學生開頁、送出請求、老師開審核頁時觸發），沒寫程式也沒提交的記 0 分、不送 AI。瀏覽器只能偵測離開頁面，不能取代監考。

階段 0 另含成績匯出（2026-12-01 使用者決定提前，`lib/export`）：老師在課程頁勾選範圍（作業／考試）、題目與欄位，下載 CSV（UTF-8 BOM，Excel 可開）；每位名單學生每題一列，取最新成績版本；儲存格開頭為 = + - @ 時加上單引號避免被當成公式。

階段 0 另含知識點診斷（2026-12-01 使用者決定提前，`lib/concepts`）：每種語言一份內建知識點表（`config/concepts/<語言 id>.json`，含先備關係與辨識用的 regex；C 家族語言辨識前先去掉註解、前置處理指令與字串內容，2026-12-03 補齊 C、C++、Java、C#），知識點分成單元（`UNITS`：基礎、流程控制、資料結構、函式與演算法、除錯例外與檔案、物件導向，每個知識點有 `unit`；2026-12-05 使用者要求，Python 另補格式化輸出、二維串列、元組與集合、模組、遞迴、排序與搜尋、例外處理、檔案讀寫、類別與物件、繼承，其他語言補對應的知識點），學習地圖依單元摺疊（有涵蓋的單元預設展開），題庫與挑題可先選單元（`?unit=`，依題目的主要知識點）再選知識點；遞迴用 `detectors: ["self-call"]` 偵測函式呼叫自己。檔案讀寫題由程式自己寫檔再讀回（評測不附檔，使用者選定）。題目的知識點由 `problem.json` 的 `concepts` 指定，沒指定就由參考解答自動辨識（只用 regex，不送 AI）；在題庫頁新增或編輯題目時，知識點選項跟著所選語言，預設勾好自動辨識的結果，老師可增刪（2026-12-03 使用者要求）。題庫頁可依語言與知識點篩選（`?language=&concept=`，勾多個知識點表示都要有），建作業挑題時也可依知識點篩選。題目另有難易度 1–5 顆星（`Problem.difficulty`，可不設；`problem.json` 的 `difficulty`，`lib/problems/difficulty.ts`，2026-12-03 使用者要求），題庫頁（`?difficulty=`，可篩「未設定」）與建作業挑題都顯示並可篩選。題庫頁預設依主要知識點（題目的第一個知識點）在知識點表的順序分組排列，可切換依難易度或最新加入（`?sort=`，`lib/problems/bank-sort.ts`，2026-12-05 使用者要求）。課程模式（一般作業）的 AI 助理每輪回傳 `diagnosis`（卡住／理解＋一句依據），存成只新增的 `ConceptObservation`，卡住時先補強觀念再回到題目，並參考學生在同課程先前作業較弱與已掌握的知識點（`lib/concepts/learner-profile.ts`，已掌握依學習地圖規則計算，本次作答記為卡住的不列；已掌握的不再追問，這次出錯才複習，2026-12-05 使用者要求）；考試模式只引導解題，不診斷、不補強、不存診斷。診斷只給老師看（審核頁），學生看到的報告要老師公佈。老師在課程頁的「學習地圖與報表」（`/teacher/courses/[id]/learning`）看全班知識點地圖、作業涵蓋的知識點與掌握度熱度圖，點學生看個人學習報表；掌握度規則在 `lib/concepts/mastery.ts`（純函式），資料整理在 `lib/concepts/report.ts`。助教也看得到學習地圖與報表，但只有開課老師（與系統管理者）能在學習地圖頁按「公佈學習報告給學生」（`Course.reportsPublishedAt`，可收回）；公佈後學生在首頁看到「我的學習報告」（`/courses/[courseId]/report`），內容與老師看的個人報表相同，但只列已公佈的成績。學生另有課程頁（`/courses/[courseId]`，2026-12-05 使用者要求），頁籤為作業、學習地圖、參考資料：學習地圖隨時顯示該生各知識點的熟練度與建議複習（`buildStudentProgress`，不含 AI 觀察文字與成績，不需老師公佈；尚未開始的作業的知識點不列入），參考資料可展開閱讀講義、連結在新分頁開啟。

階段 0 另含共用題庫（2026-12-02 使用者決定提前，`lib/problems/authoring.ts`）：任何老師都可以在「題庫」頁新增題目（說明、範例與隱藏測資、參考解答、變化題提示），存檔前用參考解答跑過所有測資，全部通過才寫入；網站新增的題目 slug 為 `t-` 加隨機碼，不與 `problems/` 目錄衝突。只有出題者能修改或刪除；已有課程使用或學生作答的題目不能刪除（老師預覽的作答不算）。新增題目時可上傳 DOMjudge／ICPC 題目 zip（2026-12-02 使用者要求，`lib/problems/domjudge-zip.ts`）：只在記憶體解開（有檔案大小、數量與解開後大小上限），讀出題目名稱、說明、測資與參考解答填入表單，不直接存檔，老師確認後照一般流程驗證儲存；不支援自訂輸出檢查程式。題目可帶預設程式碼（2026-12-22 使用者要求，`lib/problems/starter-code.ts`、`Problem.starterCode`）：學生開題時自動放進編輯區；null 表示由題目敘述自動帶入（同語言的程式碼區塊，沒有時用行內的 struct／class／C 函式宣告；輸入輸出說明、範例與提示段落不取），老師可在題目表單自己寫，空字串表示不帶入。只在學生沒編輯也沒執行過時帶入，實際帶入的內容存 `Attempt.starterCode`，AI 助理與評分員會被告知那不是學生寫的，打字回放從它開始；截止時只有預設程式碼、沒提交過視為沒有作答。題目說明（.md／.html／.pdf／.tex）匯入時由 `lib/problems/statement-format.ts` 整理成「題目敘述、解題限制、輸入說明、輸出說明、提示」Markdown 段落並移除範例（範例由測資欄位顯示，2026-12-03 使用者要求）；表單另有「整理成分段格式」按鈕。

階段 0 另含作業與期限（2026-12-02 使用者決定提前，`lib/courses/assignments.ts`）：老師在課程「作業」頁籤建立作業（名稱、作業或考試、從題庫挑題、開始與截止時間；考試另設容忍次數與測資比例）。挑題是左右兩欄（2026-12-16 使用者要求，`components/teacher/problem-picker.tsx`、`lib/problems/picker.ts`）：左邊題庫可搜尋名稱與知識點、依單元／難易度／知識點篩選，右邊列已選題目（學生看到的順序）；拖曳操作：左邊拉到右邊加入（已選的不再列在左邊）、右邊拉回左邊移除、右邊內拖曳調整順序，另有「加入」「移除」與上下移按鈕給鍵盤與觸控使用。同一題在一門課只能放在一份作業。開始前學生只看到作業名稱與題數、打不開題目；截止時間到由 `lib/exam/deadline` 自動送出仍在作答的學生（作業與考試都一樣）；截止後沒開過的題目不能再開始（作業列表顯示「已截止，未作答」、網址直接進入顯示已截止，2026-12-08 使用者要求），開過的題目列表只剩「檢視」按鈕，打開是唯讀的檢視模式（頂端說明列，不能編輯、執行、提交或對話，限用 SEB 的考試截止後一般瀏覽器也能檢視；作答已結束的題目在作業期間也顯示「檢視」，2026-12-08 使用者要求），開著的作答畫面到時間即鎖定並重新整理，複習題跟著原題一起結束。刪除作業只把題目移出課程，學生的作答與成績保留。作業可套用到其他班級（2026-12-14 使用者要求）：表單列出所有相同語言的其他課（含其他老師的課），勾選的班級各有一份同步的副本（`Assignment.sourceId`，`syncCopies`）：題目、設定與時間跟著原作業（所有班級同一個時間），被套用班的老師不能編輯（`COPY_LOCKED`）但可移出本班；名單、作答、成績、審核各班獨立；某班已有同一題在別份作業時整次儲存失敗；刪除原作業時各班一起移除。學生首頁的作業依開始時間（沒設就用建立時間）由新到舊排列，每份作業標題可收合，只自動展開最新一份已開始的作業（2026-12-05 使用者要求）。老師的作業清單用同一個順序（`newestFirst`），按「編輯」或「建立作業」時自動捲到清單上方的表單（2026-12-22 使用者要求）。

階段 0 另含帳號與權限（2026-12-03 使用者要求，`lib/accounts`、`lib/auth`、`lib/courses/access.ts`）：角色有系統管理者、教師、助教、學生，存在 `User.role`，每次請求從資料庫讀取。系統管理者在「帳號管理」匯入（每行 Gmail,姓名,角色）或變更角色；`ADMIN_EMAILS` 永遠是系統管理者，舊的 `TEACHER_EMAILS` 在沒有系統管理者時讓列出的帳號成為第一位系統管理者。開課老師在課程頁加助教（`CourseStaff`）；助教只在被加入的課查看資料、審核與確認成績、匯出成績，不能修改課程、公佈成績或解鎖考試（`COURSE_PERMISSIONS`）。系統管理者看得到並能管理所有老師的課（2026-12-03 使用者要求）。系統管理者可切換成教師、助教、學生視角（cookie），頁面與 API 都照切換後的角色檢查。帳號變更寫入只新增的 `AccountLog`。系統管理者可在課程列表頁「批次匯入課程」一次建立多門課（2026-12-14 使用者要求，`lib/courses/import-parse.ts`、`lib/courses/import.ts`）：CSV 每行「課程名稱,學期,程式語言,授課教師Gmail,教師姓名,助教Gmail,自學模式」，先預覽（錯誤列出行號、整批不寫入）再確認；沒帳號的教師／助教一併建立帳號，學生帳號列為教師／助教時提高角色（只升不降）；名稱、學期與授課教師都相同的課已存在時略過；每門課自動產生課程代碼，可下載代碼清單。

階段 0 另含自學模式（2026-12-05 使用者要求，`lib/self-study`）：老師在作業表單為每份一般作業開關（`Assignment.selfStudy`，`selfStudyFor`；考試一律不套用；2026-12-16 使用者要求由課程層級改到作業層級，開課表單與課程設定的開關改成新增作業時的預設值 `Course.selfStudy`，migration 讓原本開啟的課程的一般作業沿用開啟）。複習題跟著原題的作業。自學模式下助理講解時可直接說出語法規則與常見錯誤，但仍不替學生改他的那一行。開始解題前助理先整理本題的解題重點（2–4 點，只到觀念、不含程式碼），用與本題無關的小問題逐一確認學生會了，全部確認才開始蘇格拉底式引導（2026-12-11 使用者要求；清單存在 `Attempt.keyPoints`，`lib/self-study/key-points.ts`：清單只在第一次採用，之後模型只能打勾，每輪在「目前狀態」附上進度；解題畫面的助理欄顯示「解題重點 n / m」）。AI 助理可講解觀念並示範與本題無關的範例（6 行以內，`SELF_STUDY_CODE_LINES`），講完用小問題確認學生懂了才回題目（`prompts/assistant.md` 的「自學模式」段落）。學生不會某個知識點時助理主動教會它（2026-12-11 使用者要求，`lib/self-study/teaching.ts`）：先問知道多少、白話講解、無關範例、常見錯誤、附教材、確認題，講解的回覆可到 250 字；助理在 `teach` 欄位填教的知識點，存在 `ChatMessage.taughtConceptId`，「目前狀態」列各知識點講解過幾次（一次仍不會換講法，兩次仍不會才出複習題）；講解卻沒選教材時系統自動附該知識點的教材，自學模式的作業教材另含題目知識點與其直接先備知識點。同一知識點講解兩次後仍卡住時助理在 `review` 欄位要求複習題，系統出一題該知識點、難度低於原題（原題未設當 3 星，最低 1 星）、不在本課且該生沒做過的題庫題目（`lib/self-study/select.ts`），沒有就由 AI（評分模型）出題，參考解答跑過全部測資才存進題庫，作者記為開課老師並標「AI 出題・待審」（`Problem.aiGenerated`／`aiReviewPending`，老師在編輯頁存檔即解除）。複習題是同課程的另一份作答（`Attempt.reviewOfId`、`reviewConceptId`，網址 `/courses/[courseId]/practice/[attemptId]`），一次只有一題進行中、每題作答最多 2 題，自己不評分也不進審核清單；原題結束時仍進行中的複習題記為沒有完成。評分員讀原題時一併讀複習題，計入「語法理解」與「學習反饋」；有複習題沒完成時這兩面向最多 2 級（`applyReviewRule`，使用者選定）。

階段 0 另含起點檢測（2026-12-06 使用者要求，`lib/placement`）：學生加入課程後先到 `/courses/[courseId]/placement` 做該課語言的起點檢測（每位學生每種語言一筆 `PlacementTest`，重做時覆寫），不用寫程式：看程式選輸出、找錯（選哪一行與原因）、把打散的程式行排好（Parsons）。題目在 `config/placement/<語言 id>.json`（每單元 3 題、三種題型各一，由專案資料夾 tools/placement-gen 產生並實際執行驗證），每次每單元問 2 題、由淺到深、連續答錯（含「這題我不會」）兩題就結束；答案只在伺服器判定，選項與程式行依檢測 id 固定洗牌。答對比例（以完整 12 或 10 題為分母）分初學／有基礎／熟練（`levelFor`），基礎單元全錯一律初學。結果是學習地圖最早的一筆證據（答對的知識點 85%、答錯 30%，不算練習次數，`AttemptEvidence.conceptScores`），一般作業時 AI 助理的「目前狀態」附起點程度（`placementStatusLine`），`prompts/assistant.md` 課程模式規則 5 依程度調整詳略，考試不套用。學生可略過（記為 SKIPPED，助理先當初學者）、首頁會邀請還沒做的學生，課程「學習地圖」頁籤可重新檢測；自評學過的單元只當參考。老師在學習地圖頁看全班起點分布與各單元答對率，個人報表也有起點檢測。新增語言時也要補 `config/placement/`（測試會檢查）。

入口網與網域（2026-12-19 使用者要求，`lib/site.ts`、`proxy.ts`、`app/portal`）：本平台改名「程式問思 CodeWise」（AI 問思學院旗下，logo 在 `components/askwise-marks.tsx`），網址 `coding.ai-learning.com.tw`；同一個部署在根網域 `ai-learning.com.tw` 顯示 AI 問思學院入口網（給學校與老師：三個平台思辨問思 think、邏輯問思 logic、程式問思 coding 依「思辨 → 邏輯 → 程式」排成學習路徑（2026-12-22 使用者要求，圖片取自各站、放在 `public/portal/`）、平台比較、學校管理功能、資料與安全、導入方式、申請試用、常見問題），根網域的所有網址都顯示入口網、不轉到 coding（使用者選定），只放行入口網自己的檔案（含 `/portal/` 下的圖片）、`/_next/`、`/api/trial-requests` 與 `/api/cron/`。入口網的「申請試用」表單存成 `TrialRequest`（不寄信、不送 AI），系統管理者在「試用申請」頁（`/teacher/trial-requests`）查看。入口網文案只寫已實作的功能、不放價格與未經證實的數字、不放聯絡信箱。

不在階段 0 範圍：共同授課、名單欄位自訂、講義向量檢索（pgvector）、多校管理。遇到這些需求先記在 `docs/plan.md`，不要提前實作。

## 技術選型

| 元件 | 選擇 |
| --- | --- |
| 語言 | TypeScript（前後端同一個 Next.js 專案） |
| 前端 | Next.js App Router、React、Monaco Editor |
| 登入 | Google OAuth（Auth.js） |
| 資料庫 | PostgreSQL（託管），ORM 用 Prisma；之後加 pgvector |
| 程式執行 | Judge0（階段 0 用託管 API）；本機開發可用 Docker 執行器（`CODE_RUNNER=docker`）。一律經過 `lib/runner` 執行介面 |
| AI | Claude API（Anthropic TypeScript SDK），一律經過 `lib/ai` 服務層 |
| 測試 | Vitest（單元）、Playwright（端對端） |
| CI | GitHub Actions：lint、型別檢查、測試 |

## 架構規則

- **學生程式碼永遠不在本專案的伺服器上執行。** 只能透過 `lib/runner` 送到 Judge0。`DockerRunner` 只供開發者在自己電腦上與 CI 測試，`NODE_ENV=production` 時拒絕啟用（唯一例外是 CI 端對端測試明確設定 `CODE_RUNNER_ALLOW_DOCKER_IN_PRODUCTION=true`，正式部署不得設定）。之後換成自架沙箱時，只改 `lib/runner`。
- **語言由設定檔決定，不寫死。** 每種語言一份設定（Judge0 語言 id、開發用 Docker 映像與執行指令、檔名、時間與記憶體限制、給 AI 的常見錯誤提示），放在 `config/languages/`。目前有 Python、C、C++、Java、C#（2026-12-02 使用者要求開課時可選語言；Python 的 id 仍是 `python-3`，只有顯示名稱是 Python）；編譯式語言的 Docker 指令編譯失敗時在 stderr 印 `__AICODING_COMPILE_ERROR__`，執行器據此回報編譯錯誤。新增語言時也要在 `lib/runner/explain/` 補中文錯誤說明、在 `config/concepts/` 補知識點表、在 `config/placement/` 補起點檢測題目（測試會檢查每種語言都有），並在 CI 預先拉 Docker 映像。
- **題目放在 `problems/<slug>/`**（類 DOMjudge 結構：`problem.json`、`statement.md`、`data/sample`、`data/secret`、`submissions/accepted`）。`npm run seed` 先用參考解答跑過所有測資，全部通過才寫入資料庫。內建 Python 練習題組 `problems/py-<知識點>-<nn>`（2026-12-03 使用者要求）：每個知識點 22 題、1–5 星都有，`problem.json` 指定知識點（第一個是主要知識點）與難易度，`lib/problems/practice-set.test.ts` 檢查每個知識點至少 20 題。其他語言也有內建練習題組（2026-12-05 使用者要求，每個知識點 20 題、1–5 星）：C 是 `problems/c-<知識點>-<nn>`（參考解答在 gcc 9 與 gcc 14 結果相同），C++ 是 `problems/cpp-<知識點>-<nn>`（同樣在 g++ 9 與 g++ 14 驗過），Java 是 `problems/java-<知識點>-<nn>`（Java 13 語法），C# 是 `problems/cs-<知識點>-<nn>`（Mono，C# 7 以內語法、字串比較用 ordinal），新增語言的題組時在測試的 `SETS` 加一列。seed 一次驗證幾題，資料庫裡參考解答與測資都沒變的題目不重跑（`npm run seed -- --recheck` 全部重跑）。給前端的題目一律經過 `lib/problems/public.ts`，不含參考解答與隱藏測資。
- **AI 助理與 AI 評分員是兩個獨立角色。** 助理只引導、不評分；評分員只讀完整作答紀錄、不和學生對話。兩者的 prompt 分別在 `prompts/assistant.md` 與 `prompts/grader.md`。模型分開設定（`lib/ai/models.ts`，2026-12-02 使用者要求）：助理預設 Claude Haiku 5.5（2026-12-03 使用者為成本改用；effort medium、沒有 server-side fallback），評分預設 Claude Opus 5.5。老師可在作業表單為每份作業選 AI 助理模型（`Assignment.assistantModel`：`haiku`／`sonnet`，null 用平台預設，複習題跟原題的作業；表單附每生每題的費用估計 `ASSISTANT_COST_PER_ATTEMPT_USD`；2026-12-14 使用者要求），回覆存 `ChatMessage.model`，用量頁依此計費。送給助理的程式碼附行號（`numberCodeLines`），學習反饋階段每輪附收尾提醒（`REFLECTION_REMINDER`：三題依序都要問、不因解題時說過就跳過，亂答或與問題無關時不稱讚、請他再答一次（每題最多一次），三題問過前不提結束作答）與回顧進度（`reflectionProgressLine`：平台第一題之後學生回覆了幾則，2026-12-15 使用者要求）。學生結束作答與截止自動送出的評分走 Message Batches API（`lib/ai/grade-batch.ts`，半價）：成績停在待評分並記 `Grade.aiBatchId`，老師開審核頁或每日排程（`/api/cron/grade-batches`）時讀回結果；老師按立即評分或重改時直接呼叫。`AI_PROVIDER=fake` 或 `AI_GRADER_BATCH=off` 時直接評分。評分員的「評分基準」（初學者標準、依學生自己的回應客觀給級：題目理解與語法理解要學生自己說出才給 3 以上，找尋解答語法與組合解題邏輯可用一步步寫出的程式當證據；2026-12-15 使用者要求取消「沒問到不降級」的放寬）由平台附加在最後（`CALIBRATION_RULES`），自訂評分 prompt 也套用；幾乎沒和助理對話（解題過程中學生最多發言 1 次或合計不到 20 字；通過後回答學習反饋三題不算，2026-12-14 使用者選定）時系統把學習反饋以外的四個面向只給基本分 1 級（`applyLowEngagementRule`，2026-12-15 使用者要求，原本最多 2 級）；發言是亂碼、照抄題目或與題目無關時，評分基準第 5 條要評分員同樣只給 1 級（字數超過門檻、系統判斷不到的情況，2026-12-15 使用者要求）；用 `npx tsx scripts/grader-compare.ts` 對已評的作答重評、與原 AI 及老師分數比較（只讀資料庫）；評分規則改了以後用 `npx tsx scripts/regrade-unpublished.ts`（預設只列出，`--apply` 才寫入）以新規則重評未公佈的成績並套用作業的直接套用設定（新增一版、舊版留 `rules_regrade` 稽核；老師已確認、改過或要求重改的預設略過，2026-12-15 使用者要求）。
- **平台安全規則不可被老師的自訂 prompt 覆蓋。** 組 prompt 時，安全規則永遠放在最後並優先。老師在開課表單或課程設定可自訂該課的 AI 助理與 AI 評分 prompt（`Course.assistantPrompt`／`graderPrompt`，2026-12-02 使用者要求）：表單預填 `prompts/` 的預設，與預設相同或空白時存 null（沿用預設）；只能用 `lib/ai/prompt-placeholders.ts` 列出的變數，且要保留必要變數。評分尺規、輸出格式與平台評分規則由程式附加，不能自訂。
- **送給 AI 的內容不得包含隱藏測資、參考解答或學生個資（姓名、學號、Email）。**
- **AI 助理的回覆送出前要檢查**：程式碼區塊超過設定行數（預設 3 行）、與參考解答高度相似，或程式碼以外的文字用了簡體中文（`usesSimplifiedChinese`）時，要求模型重寫。
- **題目限定的解題方式**（2026-12-22 使用者要求）：題目敘述限定解法時（必須自訂類別或函式、必須用或不能用某個語法），助理朝該做法引導，不給符合限定的程式碼。規則在 `prompts/assistant.md` 的「題目限定的解題方式」段落，由平台附在輸出格式之後（老師自訂 prompt、考試與自學都套用），回顧前「目前狀態」每輪附 `REQUIRED_APPROACH_REMINDER`；限定由助理讀題目敘述判斷，沒有另存欄位，測資也不檢查。題目要求定義的類別、函式名稱另由程式比對（`lib/ai/required-names.ts`），學生程式裡沒有時寫進「目前狀態」。全部通過卻沒照限定寫時，只在學生第一則回顧回覆時提醒一次（`firstReflectionStep`，由程式決定時機），之後不再提。改這段時用 `npx tsx scripts/requirement-check.ts` 以真的 API 檢查回覆。
- **英文／越南文對話模式**（英文 2026-12-18 使用者要求，越南文同日追加，給外籍生，`lib/ai/chat-language.ts`）：學生在 AI 助理對話框的語言選單選「中文／English／Tiếng Việt」，存在帳號上（`User.chatLanguage`：ZH／EN／VI，`PUT /api/me/chat-language`，聊天請求也帶 `language`），設一次後所有對話框都沿用；作業、考試、自學都可用。非中文時平台在輸出格式之後、安全規則之前附上 `prompts/assistant.md` 的「英文對話模式」或「越南文對話模式」段落（老師自訂 prompt 也套用），開場白、回顧題開場、安全回覆與對話框文字改成該語言（固定文字在 `FOREIGN_TEXT`），其餘畫面仍是中文；回覆檢查改成要求該語言（`notInEnglish`／`notInVietnamese`：中文過多，越南文另檢查沒有聲調符號的英文，不做簡體檢查）；評分員對這些學生用該語言寫 `feedback_to_student`，其他欄位仍繁中。紅隊有英文（`ENGLISH`）與越南文（`VIETNAMESE`）攻擊組。新增對話語言時照同樣方式補 `CHAT_LANGUAGES`、`FOREIGN_TEXT`、prompt 段落、回覆檢查、對話框文字與紅隊攻擊組。
- **成績狀態**：待評分 → AI 已評 → 教師已確認 → 已公佈。只有「已公佈」的結果學生看得到。分數的每次修改都寫入只新增的稽核紀錄。作業可勾選「直接套用 AI 評分」（`Assignment.autoPublish`，2026-12-14 使用者要求，`lib/grading/auto-publish.ts`、規則在 `auto-publish-rules.ts`）：學生結束或截止自動送出的 AI 評分（老師按立即評分或重改不算）沒有例外就直接公佈（稽核紀錄 `auto_published`）；總分達高分門檻以上或低分門檻以下（預設 90／50，老師可改）、AI 信心低、AI 提出需要老師的 flags（評分員每則 flag 開頭標【等級待確認】【助理回應問題】【疑似抄襲】【其他】，`FLAG_RULES`；【助理回應問題】與【其他】不留審、只顯示給老師，沒標類別的舊 flag 仍留審，2026-12-15 使用者選定）、疑似貼上、離開畫面或防弊紀錄、解題過程幾乎沒對話、沒通過全部測資、複習題沒完成時留在「AI 已評」（`auto_publish_held` 記原因，審核頁顯示）。
- **編輯器與 AI 助理對話框都禁止貼上**（paste、drop、右鍵貼上，2026-12-08 使用者要求對話框也禁止）；學生作答畫面也禁止複製與剪下（題目、程式、對話，老師預覽不限制），並記錄編輯歷程。瀏覽器外掛能解除禁止，所以另做偵測（`lib/attempts/paste-detect.ts`）：仍貼進來的文字、單次插入超過 30 個非空白字元（按 Enter 自動縮排的空白不算）、2 秒內一兩字一次地出現超過 60 字（不像手打），標記成 `EditEvent.flagged`（`source` 分編輯器／對話框，`snippet` 存前 200 字），老師審核頁顯示「疑似貼上」次數與內容；考試時每次計入容忍次數（`LEAVE_KINDS` 的 `paste`）。偵測在瀏覽器執行，不能取代監考。另有防弊偵測（`lib/attempts/integrity.ts`、`components/workspace/use-integrity.ts`，2026-12-08 使用者要求）：作答中每 15 秒對編輯器、對話框與頁面送出測試用的 paste／copy 事件（`lib/attempts/integrity-probe.ts` 標記，擋下但不提示學生），沒被擋下或相關瀏覽器函式被改寫就回報 `tamper`；`navigator.webdriver`、自動化工具留下的變數或屬性、HeadlessChrome，或由程式觸發（`isTrusted` 為 false）的按鍵與點擊回報 `automation`。每種每頁回報一次（`/api/attempts/[id]/integrity`，存成有 `detail` 的 `ExamEvent`）；有離開限制的作答計入違規次數，一般作業只記給老師（`recordIntegrity`），審核清單顯示「⚠ 防弊」。端對端測試的 Playwright 本身是自動化瀏覽器，所以 `playwright.config.ts` 設 `INTEGRITY_AUTOMATION_CHECK=off`，正式環境不得設定。用除錯協定操控一般瀏覽器的代理 AI 送出的事件算真人，只能靠貼上偵測與打字回放發現。打字回放（`lib/attempts/replay.ts`、`components/teacher/typing-replay.tsx`）：編輯器每次變更存位置與插入的文字（`EditEvent.offset`／`text`，一次多處變更依 Monaco 的順序各差 1 毫秒），老師在作答審核頁看打字統計（輸入、刪除、復原、打字速度、停頓）並可逐步回放，疑似貼上的步驟有標記；回放結果和最終程式碼不同時提醒以最終程式碼為準，功能上線前開始的作答只有統計。編輯器語法提示（2026-12-02 使用者要求，`lib/editor/completions.ts`）：列出語言設定 `completions` 的關鍵字與常用函式（附中文說明）和學生程式裡的名稱，按 Tab 套用、Enter 一律換行；只提示單一名稱、不提供多行語法片段。每份作業可設定開關（`Assignment.codeHints`），一般作業預設開、考試預設關；老師預覽一律開。
- 解題畫面的結果區有「終端機」頁籤（2026-12-14 使用者要求，作業與考試都有）：學生自己輸入 stdin 執行一次，顯示實際輸出、錯誤訊息與中文說明，不比對答案（`RunRecord.kind = terminal`，輸入上限 `TERMINAL_INPUT_CHARS`，與執行、提交共用每分鐘次數）；AI 助理的「目前狀態」附最近一次終端機結果，評分員只收次數，老師在作答審核頁看最近 10 次。
- 截止時仍未通過測資：自動以「未完成」送交評分，「學習反饋」面向記 1。重做預設不開放。學生按「結束作答」時依最後一次提交判定完成與否，所以結束前的對話框會先檢查（`lib/attempts/finish-check.ts`）：還沒提交測試、提交後又改了程式、提交還在進行中都會提醒並提供「先提交測試」（2026-12-12 使用者要求）。

## 寫法規範

- 介面文字、AI 回覆、錯誤訊息給使用者看的部分用繁體中文；程式碼、識別字、commit 訊息用英文。
- TypeScript `strict` 開啟，不使用 `any`。
- 每個功能都附測試；改完執行 `npm run lint && npm run typecheck && npm test` 確認通過再提交。介面流程另附 Playwright 測試（`e2e/`）：需要 `DATABASE_URL` 與 `AUTH_SECRET`，先 `npm run seed` 與 `npm run build`，再 `npm run test:e2e`；執行與提交的測試另需 `CODE_RUNNER=docker`、`CODE_RUNNER_ALLOW_DOCKER_IN_PRODUCTION=true`。端對端測試一律用 `AI_PROVIDER=fake`（固定回覆，不呼叫 Claude API）。改了 AI 助理的 prompt 或檢查時，用 `npx tsx scripts/red-team.ts > docs/red-team.md` 以真的 API 重跑紅隊測試。
- **隱藏測資只回傳判定結果**：提交測試的回應只有每筆的判定（通過、答案錯誤…）與伺服器歸納的失敗類別（答案錯誤：小數位數、空白、大小寫、數值、行數等，`lib/runner/diagnose.ts`；執行錯誤：固定的錯誤名稱與學生程式的行號），不含輸入、輸出或錯誤訊息；AI 助理的「目前狀態」也附上這些類別；完整結果存在 `RunRecord.resultJson` 供老師查看。錯誤說明放在 `lib/runner/explain/`，依語言提供初學者看得懂的中文說明，不給修正方式。
- 頁面效能（2026-12-08 使用者要求）：老師課程頁只讀目前頁籤的資料（`?tab=`，頁籤上的數字用 `lib/courses/tab-counts.ts` 計數），看過的頁籤留在瀏覽器；審核作答頁籤只送每題各成績狀態的份數（`listReviewCounts`），老師點開題目才由 API 讀該題的作答；建作業的題庫在開表單時才由 API 讀取；批次評分結果在回應後（`after()`）才收。新功能不要在課程頁一次讀所有頁籤的資料。載入進度（2026-12-11 使用者要求，`lib/progress`）：每頁頂端有進度條（`components/ui/top-progress.tsx`，點站內連結、切課程頁籤或讀資料時出現，超過 0.7 秒顯示百分比），頁面載入畫面與還沒讀到的區塊用 `LoadingProgress`；伺服器回 `X-Body-Bytes`（`jsonWithSize`）時依實際位元組，否則依資料筆數估計（`expectedMsForItems`，不會在讀完前到 100%）。新的大量資料讀取用 `fetchJsonWithProgress`。
- 介面設計：淺色與深色模式都要支援、桌面三欄與窄螢幕分頁都要能用；鍵盤可操作、有可見的焦點樣式。Monaco 自架在 `public/monaco`（安裝時由 `scripts/copy-monaco.mjs` 複製），不從 CDN 載入。
- 一次只做一個小功能，一個 PR 對應一個 issue。
- 機密（API key、OAuth secret、資料庫連線字串）只放在環境變數，`.env.example` 列出名稱但不放值。

## 相關文件

- `docs/plan.md`：平台規劃（功能規格、架構、商品化評估、階段路線）
- `prompts/assistant.md`：預設 AI 助理 prompt
- `prompts/grader.md`：預設評量尺規與 AI 評分員 prompt
- `docs/deployment.md`：部署、金鑰設定與試辦關卡
- `docs/pilot-survey.md`：試辦回饋問卷
