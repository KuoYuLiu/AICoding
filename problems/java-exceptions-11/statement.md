## 題目敘述

寫函式 `parseOne(token, pos)`：token 不是整數就丟出例外，訊息為 `error at position 位置: token`；再寫 `sumAll(tokens)` 逐一呼叫 parseOne 加總，但**不**自己 catch。主程式呼叫 sumAll，成功印出總和，失敗印出例外訊息（例外從 parseOne 經過 sumAll 傳到主程式）。位置從 1 起算。

## 輸入說明

一行，1–50 個不含空白的字串（若是數字，絕對值 ≤ 10⁶）。

## 輸出說明

一行。
