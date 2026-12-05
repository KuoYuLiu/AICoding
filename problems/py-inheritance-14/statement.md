## 題目敘述

定義例外階層：`class AppError(Exception)`，子類別 `InputError(AppError)` 與 `RangeError(AppError)`。函式 `read_score(text)`：不是整數 raise InputError，不在 0–100 raise RangeError，否則回傳分數。讀入 n 行，成功印分數；InputError 印 `輸入錯誤：內容`；RangeError 印 `範圍錯誤：內容`；最後印出錯誤總數（用 `except AppError` 一起計算）。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），接下來 n 行。

## 輸出說明

n + 1 行。
