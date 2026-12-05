## 題目敘述

把 n 筆固定長度的紀錄（每筆是兩個 int：id 與 score，共 8 位元組）以二進位寫進 `recs.bin`。之後處理 q 個查詢 `k`：用 `RandomAccessFile` 的 `seek` 直接跳到第 k 筆（1 起算）讀出並印 `id score`，超出範圍印 `invalid`。

## 輸入說明

第一行 n（1 ≤ n ≤ 1000），接著 n 行 id score；再一行 q，接著 q 個 k（|k| ≤ 10⁶）。

## 輸出說明

q 行。
