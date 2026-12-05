## 題目敘述

父類別 `Account`：`deposit(x)`、`withdraw(x)`（餘額不足時回傳 False 不扣款）。子類別 `SavingAccount` 覆寫 `withdraw`：每次提款額外扣 10 元手續費（餘額要夠付提款加手續費），並新增 `add_interest(rate)`：餘額乘上 (1 + rate / 100) 後取整數。讀入帳戶種類與指令，失敗印 `失敗`，最後印餘額。

## 輸入說明

第一行 `normal` 或 `saving`，第二行 q，接下來 q 行 `d x`、`w x` 或 `i rate`（只有 saving 會有 i）。

## 輸出說明

若干行。
