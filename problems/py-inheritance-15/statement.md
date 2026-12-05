## 題目敘述

父類別 `Report(title, values)` 有 `summary()`：回傳 `標題: 結果`，其中結果由子類別的 `compute()` 決定（模板方法）。子類別 `SumReport` 算總和、`AvgReport` 算平均（兩位小數）、`MaxReport` 算最大值。讀入 n 份報表（`種類 標題 數字…`）印出 summary。

## 輸入說明

第一行 n（1 ≤ n ≤ 20），接下來 n 行：種類（sum、avg、max）、標題（不含空白）、至少一個整數。

## 輸出說明

n 行。
