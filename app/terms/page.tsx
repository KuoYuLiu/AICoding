import type { Metadata } from "next";
import Link from "next/link";
import { LegalList, LegalPage, LegalSection } from "@/components/legal-page";
import { contactEmail } from "@/lib/legal/contact";

export const metadata: Metadata = { title: "服務條款 · AICoding" };

export default function TermsPage() {
  const email = contactEmail();
  return (
    <LegalPage title="服務條款">
      <p>
        歡迎使用 AICoding（以下稱「本平台」）。登入或使用本平台，即表示你同意本條款與
        <Link href="/privacy" className="text-indigo-600 underline underline-offset-4 dark:text-indigo-400">隱私權政策</Link>。
      </p>

      <LegalSection title="一、服務內容">
        <p>
          本平台提供程式設計練習與評量：老師開課、指派題目；學生在網頁上撰寫並執行程式，由 AI 助理以提問方式引導；作答結束後由 AI 評分員依尺規評量思考過程，經老師確認後公佈成績。本平台目前為課程試辦，功能可能調整。
        </p>
      </LegalSection>

      <LegalSection title="二、帳號">
        <LegalList
          items={[
            "使用 Google 帳號登入。學生以老師提供的課程代碼、學號與姓名加入課程，每個學號只能綁定一個帳號。",
            "請勿把帳號借給他人，或用他人的學號加入課程。",
            "教師與助教帳號由平台系統管理者設定。",
          ]}
        />
      </LegalSection>

      <LegalSection title="三、學習誠信">
        <LegalList
          items={[
            "編輯器不允許貼上，並會記錄編輯歷程；大段程式碼瞬間出現會標記給老師。",
            "AI 助理的目的是引導你思考，不會直接提供完整解答；請不要試圖誘導它給出答案。",
            "考試模式下切換分頁、視窗或離開全螢幕都會被記錄，達到老師設定的次數時作答會鎖定。",
            "違反課程規定的處理方式由授課老師依學校規定決定。",
          ]}
        />
      </LegalSection>

      <LegalSection title="四、可接受的使用方式">
        <p>使用本平台時，請勿：</p>
        <LegalList
          items={[
            "提交意圖破壞、攻擊或濫用執行環境的程式（例如嘗試存取網路、讀取系統檔案或耗盡資源）。",
            "嘗試取得隱藏測資、參考解答或其他使用者的資料。",
            "干擾平台運作，或以自動化方式大量送出請求。",
          ]}
        />
      </LegalSection>

      <LegalSection title="五、內容的權利">
        <p>
          你撰寫的程式碼與文字屬於你。你同意本平台為提供服務而儲存、執行、交給 AI 處理，並提供給你的授課老師與助教查看。題目與課程資料的權利屬於出題者或開課老師。
        </p>
      </LegalSection>

      <LegalSection title="六、AI 回覆與成績">
        <p>
          AI 助理與 AI 評分員的內容可能有錯誤，僅供學習參考。成績以老師確認並公佈的結果為準；對成績有疑問請洽授課老師。
        </p>
      </LegalSection>

      <LegalSection title="七、服務提供與責任">
        <p>
          本平台盡力維持正常運作，但不保證服務不中斷或沒有錯誤，也可能因維護或第三方服務異常而暫停。在法律允許的範圍內，本平台不對因使用或無法使用服務造成的間接損失負責。違反本條款時，本平台或授課老師得限制或停止該帳號的使用。
        </p>
      </LegalSection>

      <LegalSection title="八、條款變更與準據法">
        <p>本條款修改時會更新本頁的生效日期。本條款依中華民國法律解釋。</p>
        <p>
          有任何問題請洽你的授課老師
          {email ? (
            <>
              ，或寄信到 <a href={`mailto:${email}`} className="text-indigo-600 underline underline-offset-4 dark:text-indigo-400">{email}</a>
            </>
          ) : null}
          。
        </p>
      </LegalSection>
    </LegalPage>
  );
}
