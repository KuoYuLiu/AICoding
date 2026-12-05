## 題目敘述

定義只有純虛擬函式的類別 `Payable`（當作介面），有 `name()` 與 `amount()`。三個類別實作它：`Employee`（月薪）、`Invoice`（品項、數量、單價，金額 = 數量 × 單價）、`Contractor`（時數 × 時薪）。依序印出 `名稱 金額`，最後一行印 `total 總金額`。

## 輸入說明

第一行 n（1 ≤ n ≤ 30），接著 n 行：`employee 姓名 月薪`、`invoice 品項 數量 單價` 或 `contractor 姓名 時數 時薪`（0–10⁵ 的整數）。

## 輸出說明

n + 1 行。
