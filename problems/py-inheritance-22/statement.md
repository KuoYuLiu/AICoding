## 題目敘述

定義父類別 `Rule`，方法 `apply(cart)` 回傳折扣金額（預設 0），`describe()` 回傳規則說明。子類別：
- `PercentOff(p)`：總額打折 p%（折扣金額用 `//` 取整），說明 `全館 p% off`；
- `BuyNGetOne(item, n)`：某商品每買 n 件送 1 件（每 n+1 件中 1 件免費），說明 `item 買 n 送 1`；
- `Threshold(limit, minus)`：總額達 limit 時減 minus，說明 `滿 limit 減 minus`。

所有規則依序計算，每條規則都用「原始總額」計算折扣。印出原始總額、每條有折扣的規則 `說明: -金額`，最後印出 `應付 金額`（最少 0）。

## 輸入說明

第一行 n（1 ≤ n ≤ 30），接下來 n 行 `商品 單價 數量`；再一行 m（0 ≤ m ≤ 10），接下來 m 行規則：`percent p`、`buy 商品 n`、`threshold limit minus`。

## 輸出說明

若干行。
