## 題目敘述

讀入 n 行伺服器日誌（`時間 等級 訊息`，等級為 INFO、WARN、ERROR）寫進 `server.log`。再讀檔：把所有 ERROR 行另存到 `errors.log`，統計三種等級的數量。最後印出 `INFO 數量`、`WARN 數量`、`ERROR 數量` 三行，再印出 `errors.log` 的內容（沒有錯誤印 `no errors`）。

## 輸入說明

第一行 n（1 ≤ n ≤ 100），接著 n 行日誌（每行 ≤ 100 字元）。

## 輸出說明

若干行。
