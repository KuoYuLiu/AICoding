## 題目敘述

父類別 `Notifier` 有 `send(user, msg)`：先呼叫 `format(msg)`（子類別可以覆寫），再回傳 `[管道] user: 格式化後的訊息`，管道名稱是類別屬性 `channel`。子類別：`Email`（channel `email`，format 在訊息前加 `主旨：`）、`SMS`（channel `sms`，訊息超過 10 個字只保留前 10 個字再加 `...`）、`Push`（channel `push`，不覆寫 format）。讀入 n 個通知並印出結果；不認得的管道印 `不支援 管道`。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），接下來 n 行：`管道 使用者 訊息`（訊息可含空白）。

## 輸出說明

n 行。
