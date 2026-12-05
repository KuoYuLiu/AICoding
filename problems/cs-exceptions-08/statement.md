## 題目敘述

寫函式 `toFahrenheit(c)`：攝氏低於 −273.15（絕對零度）時丟出例外，訊息為 `below absolute zero`；否則回傳 F = C × 9 / 5 + 32。讀入 q 個攝氏溫度，印出華氏（一位小數）或例外訊息。

## 輸入說明

第一行 q（1 ≤ q ≤ 20），第二行 q 個整數（|c| ≤ 10⁴）。

## 輸出說明

q 行。

## 提示

`ArgumentOutOfRangeException` 的 Message 會附上參數名稱，所以這裡直接印出固定的訊息。
