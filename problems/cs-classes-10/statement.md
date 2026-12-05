## 題目敘述

定義類別 `Item`（名稱、單價、數量）與 `Cart`（內含多個 Item）。Cart 有方法 `add(name, price, qty)`（同名商品數量相加，單價以第一次為準）、`remove(name)`（不存在時回傳 false）、`total()`。依序處理指令，`remove` 失敗印 `no 名稱`，`total` 印出總金額，`list` 依加入順序印出 `名稱 x數量`（空的印 `empty`）。

## 輸入說明

第一行 q（1 ≤ q ≤ 100），接著 q 行 `add 名稱 單價 數量`、`remove 名稱`、`total` 或 `list`（單價、數量 1–1000）。

## 輸出說明

依指令輸出。
