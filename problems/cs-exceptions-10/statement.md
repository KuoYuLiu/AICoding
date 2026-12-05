## 題目敘述

定義例外類別 `ScoreException`（繼承 `Exception`）。讀入 n 行 `姓名 分數`，分數不在 0–100 時丟出 `ScoreException`，訊息是 `bad score for 姓名`；catch 住印出訊息。最後印出合法分數的平均（一位小數），沒有合法分數印 `no valid scores`。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），接著 n 行 `姓名 分數`（分數為整數，絕對值 ≤ 1000）。

## 輸出說明

若干行。
