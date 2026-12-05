## 題目敘述

內建陣列是 `{10, 20, 30, 40, 50}`。處理 q 行指令：`div a b` 印出 a / b、`get i` 印出第 i 個元素、`num s` 把 s 轉成整數印出。用多個 catch 依例外類型（`ArithmeticException`、`ArrayIndexOutOfBoundsException`、`NumberFormatException`）分別印 `divide by zero`、`bad index`、`bad number`。

## 輸入說明

第一行 q（1 ≤ q ≤ 20），接著 q 行指令（數字的絕對值 ≤ 10⁶）。

## 輸出說明

q 行。
