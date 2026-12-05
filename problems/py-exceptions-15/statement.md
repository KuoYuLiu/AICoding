## 題目敘述

請定義例外類別 `class NegativeError(Exception): pass`。函式 `sqrt_int(n)` 在 n < 0 時 `raise NegativeError`，否則回傳最大的整數 x 使 x² ≤ n（用迴圈找）。讀入 n 個整數，成功印結果，遇到 NegativeError 印 `負數沒有平方根`。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），第二行 n 個整數（|x| ≤ 10⁶）。

## 輸出說明

n 行。
