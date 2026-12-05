## 題目敘述

父類別 `Shape` 的 `area()` 與 `perimeter()` 都 `raise NotImplementedError`，方法 `describe()` 回傳 `名稱 面積 周長`（兩位小數），其中名稱是 `type(self).__name__`。子類別 `Circle(r)`（π 用 `math.pi`）、`Rect(w, h)`、`Triangle(a, b, c)`（面積用海龍公式）實作兩個方法。讀入 n 個圖形印出 `describe()`；若是三邊無法組成三角形印 `不是三角形`。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），接下來 n 行：`circle r`、`rect w h` 或 `triangle a b c`（正整數）。

## 輸出說明

n 行。
