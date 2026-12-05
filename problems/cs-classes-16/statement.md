## 題目敘述

定義類別 `Thermostat`，用屬性（property）`Temperature` 包住私有欄位（初始 20），只能透過 `Set(t)` 修改：t 不在 10–30 時拒絕（回傳 false、溫度不變）。另有 `Up()`、`Down()` 各調 1 度（同樣不能超出 10–30）。執行指令，被拒絕時印 `rejected`，`show` 印出溫度。

## 輸入說明

第一行 q（1 ≤ q ≤ 100），接著 q 行 `set t`、`up`、`down` 或 `show`（|t| ≤ 100）。

## 輸出說明

依指令輸出。
