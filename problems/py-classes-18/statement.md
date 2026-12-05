## 題目敘述

請定義類別 `Temperature`，內部用 `self._celsius` 存攝氏溫度。用 `@property` 提供 `celsius`（讀取）與 `fahrenheit`（讀取，換算 c × 9 / 5 + 32），並用 `@celsius.setter` 在設定低於 −273.15 時 `raise ValueError`。讀入多個要設定的溫度，成功印出 `C F`（各一位小數），失敗印 `不合理`（溫度維持原值）。一開始溫度是 0。最後一行印出最終的攝氏溫度。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），第二行 n 個小數。

## 輸出說明

n + 1 行。
