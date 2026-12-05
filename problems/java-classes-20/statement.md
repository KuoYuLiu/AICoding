## 題目敘述

定義類別 `ParkingLot(capacity)`：`enter(plate, time)` 讓車進場（滿了回傳 `full`，車牌已在場內回傳 `duplicate`），`leave(plate, time)` 讓車離場並回傳費用（不在場內回傳 `not found`）。費用：停車分鐘數無條件進位成小時，每小時 30 元，至少收 1 小時。時間以從 0 起算的分鐘數表示。依序處理指令並印出回傳結果（進場成功印 `ok`、離場印 `fee 金額`），最後印出 `revenue 總收入` 與 `parked 場內車數`。

## 輸入說明

第一行 capacity 與 q（1 ≤ capacity ≤ 100，1 ≤ q ≤ 200），接著 q 行 `in 車牌 時間` 或 `out 車牌 時間`（時間 0–10⁶，同一台車離場時間不早於進場時間）。

## 輸出說明

q + 2 行。
