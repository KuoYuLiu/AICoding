/** The five guidance stages shared by the AI assistant and the rubric. `nameEn`／`hintEn`: English chat mode. */
export const STAGES = [
  { id: 1, name: "題目理解", hint: "用自己的話說出輸入、輸出與要求", nameEn: "Understand the problem", hintEn: "Say the input, output and requirements in your own words" },
  { id: 2, name: "找尋語法", hint: "找出需要用到的語法並說明理由", nameEn: "Find the syntax", hintEn: "Find the syntax you need and explain why" },
  { id: 3, name: "組合邏輯", hint: "先列步驟，再寫成程式", nameEn: "Build the logic", hintEn: "List the steps first, then turn them into code" },
  { id: 4, name: "語法理解", hint: "解釋自己程式中的關鍵語法", nameEn: "Explain the syntax", hintEn: "Explain the key syntax in your own program" },
  { id: 5, name: "學習反饋", hint: "測資全部通過後回顧整個過程", nameEn: "Reflect", hintEn: "Look back on the whole process after all tests pass" },
] as const;
