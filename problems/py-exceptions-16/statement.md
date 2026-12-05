## 題目敘述

帳戶一開始有 0 元。讀入指令 `deposit x`、`withdraw x`、`show`：
- 金額不是正整數時印 `金額錯誤`；
- 提款超過餘額時印 `餘額不足`（不扣款）；
- `show` 印出餘額；其他指令印 `未知指令`。

請寫函式 `withdraw(balance, amount)`，在餘額不足時 `raise ValueError("餘額不足")`，主程式用 try／except 處理。

## 輸入說明

第一行 q（1 ≤ q ≤ 100），接下來 q 行指令。

## 輸出說明

依指令印出。
