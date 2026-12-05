## 題目敘述

父類別 `Greeter` 的 `greet(name)` 回傳 `你好，名字`。子類別 `PoliteGreeter` 覆寫 `greet`：先用 `super().greet(name)` 取得原本的字串，再在後面加上 `，很高興見到你！`。子類別 `LoudGreeter` 則把原本的字串加上 `!!!` 並重複兩次（中間空一格）。讀入種類與名字印出結果。

## 輸入說明

一行，種類（plain、polite、loud）與名字。

## 輸出說明

一行。
