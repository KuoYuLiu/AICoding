import type { Metadata } from "next";
import Link from "next/link";
import { LegalList, LegalPage, LegalSection } from "@/components/legal-page";
import { contactEmail } from "@/lib/legal/contact";

export const metadata: Metadata = { title: "隱私權政策 · 程式問思" };

export default function PrivacyPage() {
  const email = contactEmail();
  return (
    <LegalPage title="隱私權政策">
      <p>
        程式問思（AI 問思學院旗下平台，以下稱「本平台」）是給程式設計初學者的 AI 輔助學習平台，由開課老師用於課程教學。本政策說明本平台蒐集哪些資料、如何使用、交給哪些服務處理，以及你可以如何查詢或要求刪除。
      </p>

      <LegalSection title="一、我們蒐集的資料">
        <LegalList
          items={[
            <>
              <strong>Google 帳號基本資料</strong>：你用 Google 登入時，本平台只取得 Email、姓名與大頭貼網址（OpenID Connect 的 openid、email、profile 範圍），不會讀取你的 Gmail、雲端硬碟或其他 Google 資料。
            </>,
            <>
              <strong>修課名單</strong>：老師匯入的學號與姓名，以及你加入課程時輸入的學號與姓名（用來把 Google 帳號綁定到名單）。
            </>,
            <>
              <strong>作答紀錄</strong>：你寫的程式碼、編輯歷程（每次修改的內容與時間、嘗試貼上的紀錄）、執行與提交測試的結果、與 AI 助理的對話、學習反饋內容。
            </>,
            <>
              <strong>考試紀錄</strong>：考試模式下切換分頁、切換視窗或離開全螢幕的次數與時間。
            </>,
            <>
              <strong>成績與學習診斷</strong>：AI 評分結果、老師修改與確認的分數與評語（每次修改都留有紀錄）、AI 助理判斷的知識點掌握情形。
            </>,
            <>
              <strong>教師與助教</strong>：帳號角色、開課與課程設定、帳號變更紀錄。
            </>,
            <>
              <strong>Cookie</strong>：只使用維持登入所需的 Cookie，以及系統管理者切換檢視角色的 Cookie。本平台不使用廣告或第三方追蹤 Cookie。
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection title="二、使用目的">
        <LegalList
          items={[
            "讓你登入並加入老師開設的課程。",
            "由 AI 助理以提問方式引導你解題，並依你的作答過程提供練習建議。",
            "執行你的程式並以測資判定結果。",
            "由 AI 評分員依尺規評量思考過程，經老師確認後公佈成績。",
            "讓老師了解全班與個人的學習狀況（學習地圖與學習報告），以及確認作答的完整性（例如偵測大段程式碼瞬間出現）。",
            "維護平台安全與排除錯誤。",
          ]}
        />
        <p>本平台不販售個人資料，也不將資料用於廣告。</p>
      </LegalSection>

      <LegalSection title="三、交給哪些服務處理">
        <p>本平台使用下列服務運作，這些服務只在提供服務所需的範圍內處理資料：</p>
        <LegalList
          items={[
            <>
              <strong>Google</strong>：登入驗證。
            </>,
            <>
              <strong>Vercel</strong>：網站主機。
            </>,
            <>
              <strong>Neon</strong>：資料庫，位於新加坡。
            </>,
            <>
              <strong>Anthropic（Claude API）</strong>：AI 助理與 AI 評分。送出的內容是題目、你的程式碼、作答紀錄與對話，<strong>不包含你的姓名、學號或 Email</strong>，也不包含隱藏測資與參考解答。依 Anthropic 的商業服務條款，透過 API 送出的資料預設不會用來訓練模型。
            </>,
            <>
              <strong>Judge0（經 RapidAPI 託管）</strong>：執行你的程式碼並回傳結果。只送出程式碼與測資輸入，不包含個人資料。
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection title="四、誰看得到你的資料">
        <LegalList
          items={[
            "你自己：你的作答、與 AI 的對話，以及老師公佈後的成績與學習報告。",
            "你的課程的開課老師與助教，以及平台系統管理者：你在該課程的名單資料、作答紀錄、成績與學習診斷。",
            "其他學生看不到你的任何資料。",
          ]}
        />
      </LegalSection>

      <LegalSection title="五、Google 使用者資料">
        <p>
          本平台使用從 Google API 取得的資料時，遵守{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy" className="text-indigo-600 underline underline-offset-4 dark:text-indigo-400">
            Google API 服務使用者資料政策
          </a>
          ，包括其中的「有限使用（Limited Use）」規定。從 Google 取得的 Email、姓名與大頭貼只用於登入與在課程中辨識你，不會轉讓給第三方，也不用於廣告或訓練 AI 模型。
        </p>
      </LegalSection>

      <LegalSection title="六、保存與刪除">
        <p>
          作答紀錄與成績在課程進行期間及結束後供老師查詢成績所需的期間保存。你可以向授課老師要求查詢、更正或刪除你的資料；老師可以解除你的帳號與名單的綁定。為了確保成績公正，分數修改紀錄與帳號變更紀錄只新增不修改，會保存到課程資料刪除為止。
        </p>
      </LegalSection>

      <LegalSection title="七、資料安全">
        <p>
          全站使用 HTTPS 加密傳輸；資料庫與各服務的金鑰只存在伺服器的環境變數中。學生程式碼不在本平台伺服器上執行，而是送到隔離的執行服務。
        </p>
      </LegalSection>

      <LegalSection title="八、政策變更與聯絡方式">
        <p>本政策修改時會更新本頁的生效日期；重大變更會在網站上公告。</p>
        <p>
          對個人資料有任何問題或要求，請洽你的授課老師
          {email ? (
            <>
              ，或寄信到 <a href={`mailto:${email}`} className="text-indigo-600 underline underline-offset-4 dark:text-indigo-400">{email}</a>
            </>
          ) : null}
          。另請參閱<Link href="/terms" className="text-indigo-600 underline underline-offset-4 dark:text-indigo-400">服務條款</Link>。
        </p>
      </LegalSection>
    </LegalPage>
  );
}
