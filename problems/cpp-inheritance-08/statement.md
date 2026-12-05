## 題目敘述

父類別 `Counter` 有一個 protected 欄位 `count`（初始 0），方法 `increment()` 讓 count 加 1、`get()` 回傳 count。子類別 `DoubleCounter` 覆寫 `increment()` 每次加 2；子類別 `StepCounter` 的建構子收一個步伐 s，每次加 s。兩個子類別都直接使用父類別的 `count` 欄位。讀入 n 個計數器，各呼叫 `increment()` k 次後印出 get()。

## 輸入說明

第一行 n（1 ≤ n ≤ 20），接著 n 行：`basic k`、`double k` 或 `step s k`（0 ≤ k ≤ 1000，-1000 ≤ s ≤ 1000）。

## 輸出說明

n 行。
