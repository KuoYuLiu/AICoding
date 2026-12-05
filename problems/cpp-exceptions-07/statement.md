## 題目敘述

帳戶一開始有 b 元。寫函式 `withdraw(balance, x)` 與 `deposit(balance, x)`（balance 用參考傳入）：金額 ≤ 0 時丟出 `invalid_argument("invalid amount")`，提款超過餘額時丟出 `runtime_error("insufficient funds")`。依序處理指令，失敗時印出例外訊息並忽略該筆；最後印出餘額。

## 輸入說明

第一行 b 與 q（0 ≤ b ≤ 10⁶，1 ≤ q ≤ 50），接著 q 行 `withdraw x` 或 `deposit x`（|x| ≤ 10⁶）。

## 輸出說明

若干行，最後一行 `balance 餘額`。
