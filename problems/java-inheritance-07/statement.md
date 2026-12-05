## 題目敘述

父類別 `Account`（餘額，方法 `deposit(x)`、`withdraw(x)`：餘額不足印 `fail`，否則扣款印 `ok`）。子類別 `SavingsAccount` 覆寫 `withdraw`：最多只能成功提款 3 次，第 4 次起印 `limit` 且不扣款，否則交給父類別的 `withdraw` 處理（餘額不足時印 `fail`，不算一次）；另有方法 `addInterest(r)`，餘額增加 餘額 × r ÷ 100（整數除法）。帳戶一開始餘額 0，依序執行指令，`balance` 印出餘額。

## 輸入說明

第一行 q（1 ≤ q ≤ 50），接著 q 行指令：`deposit x`、`withdraw x`、`interest r`、`balance`（0 ≤ x ≤ 10⁶，0 ≤ r ≤ 100）。

## 輸出說明

依指令輸出。
