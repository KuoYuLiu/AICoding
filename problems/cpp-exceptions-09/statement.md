## 題目敘述

內建陣列是 `{10, 20, 30, 40, 50}`。處理 q 行指令：`div a b` 印出 a / b（b 為 0 時自己丟出 `domain_error`）、`get i` 用 `at(i)` 取第 i 個元素（超出範圍丟 `out_of_range`）、`num s` 把 s 轉成整數（失敗丟 `invalid_argument`）。用多個 catch 依例外類型分別印 `divide by zero`、`bad index`、`bad number`。

## 輸入說明

第一行 q（1 ≤ q ≤ 20），接著 q 行指令（數字的絕對值 ≤ 10⁶）。

## 輸出說明

q 行。
