## 題目敘述

父類別 `Shape` 有方法 `area()` 回傳 0。子類別 `Rect(w, h)`、`Square(s)` 覆寫 `area()`，其中 `Square` 繼承 `Rect`（`super().__init__(s, s)`）。讀入 n 個圖形（`rect w h` 或 `square s`），印出每個面積。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），接下來 n 行。

## 輸出說明

n 行。
