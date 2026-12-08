# 考試限用 Safe Exam Browser（SEB）

老師可以把考試設定成「只能用 Safe Exam Browser 作答」。SEB 是免費的考試專用瀏覽器（Windows、macOS、iPad），開啟後全螢幕鎖定，不能切換到其他程式、不能裝外掛，也沒有開發者工具。

## 平台怎麼檢查

- **有填 Config Key（建議）**：SEB 每個請求都會帶 `X-SafeExamBrowser-ConfigKeyHash` 標頭，內容是「網址＋Config Key」的 SHA-256。平台用老師填的 Config Key 算一次比對，只有用老師那份設定檔開的 SEB 對得上（`lib/exam/seb.ts`）。解題頁通過檢查後，平台在瀏覽器存一個 12 小時、只屬於這份作答的簽章 cookie，作答用的 API（自動儲存、執行、提交、對話、結束作答）有標頭或 cookie 才接受（`lib/exam/seb-request.ts`），因為 macOS 版 SEB 的背景請求不一定帶標頭。
- **沒填 Config Key**：只檢查瀏覽器名稱有沒有 `SEB/版本`。懂技術的學生可以偽裝，只適合先試用。
- 一般瀏覽器打開考試題目只會看到「只能用 Safe Exam Browser 作答」，不會建立作答紀錄。

## 老師設定步驟

1. 到 <https://safeexambrowser.org/download_en.html> 下載安裝 SEB，打開附帶的 **SEB Config Tool**（設定工具；macOS 在 SEB 選單的 Preferences）。
2. **General**：Start URL 填學生的課程頁，例如 `https://ai-learning.com.tw/courses/<課程代號>`（老師課程頁網址中 `/teacher/courses/` 後面那段）。
3. **Exam**：勾選「Use Browser Exam Key and Configuration Key (send in HTTP header)」，下方會顯示 **Configuration Key**（64 個英數字），複製起來。
4. 在平台編輯考試：類型選「考試」，勾「只能用 Safe Exam Browser 作答」，把 Configuration Key 貼到「Config Key」欄位後儲存。
5. 在 Config Tool 存成 `.seb` 設定檔（Use for：Starting an exam），發給學生。學生雙擊就會用 SEB 開啟課程頁，登入後點考試題目。
6. **之後改了設定檔的任何選項，Config Key 都會改變**，要重新複製到平台。

## 考試前請先試一次

- **Google 登入**：Google 有時會擋內嵌瀏覽器登入（顯示「這個瀏覽器或應用程式可能不安全」）。請用學生帳號在 SEB 裡實際登入一次；若被擋，可在 SEB 設定的 Browser 頁籤允許開新視窗，或讓學生考試前先在 SEB 裡登入。
- 在 SEB 裡打開考試題目、打幾行程式、按執行，確認都正常；再用一般瀏覽器打開同一題，應該看到「只能用 Safe Exam Browser 作答」。
- 如果在 SEB 裡看到「你的 Safe Exam Browser 設定和這份考試的設定不一樣」，代表學生的設定檔和平台上的 Config Key 不一致（通常是改過設定檔沒重新複製）。

## 限制

- SEB 只鎖住學生用來考試的那台電腦；手機、第二台電腦仍要靠監考。
- 平台原本的防弊（全螢幕、離開次數、禁止貼上與複製、外掛與自動化偵測、打字回放）在 SEB 裡照樣運作。
