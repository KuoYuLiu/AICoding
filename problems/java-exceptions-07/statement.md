## 題目敘述

帳戶一開始有 b 元。寫方法 `withdraw(x)` 與 `deposit(x)`（餘額存在 static 欄位）：金額 ≤ 0 時丟出 `IllegalArgumentException("invalid amount")`，提款超過餘額時丟出 `IllegalStateException("insufficient funds")`。依序處理指令，失敗時印出例外訊息並忽略該筆；最後印出餘額。

## 輸入說明

第一行 b 與 q（0 ≤ b ≤ 10⁶，1 ≤ q ≤ 50），接著 q 行 `withdraw x` 或 `deposit x`（|x| ≤ 10⁶）。

## 輸出說明

若干行，最後一行 `balance 餘額`。
