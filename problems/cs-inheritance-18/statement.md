## 題目敘述

實作「訂閱—通知」：抽象類別 `Listener`（名稱，抽象方法 `onEvent(主題, 值)`）。子類別：`Printer` 印 `名稱 got 主題 值`；`Summer` 把收到的值累加後印 `名稱 total 累計值`；`Alert` 只在值大於門檻時印 `名稱 ALERT 值`。指令：`sub printer 名稱 主題`、`sub summer 名稱 主題`、`sub alert 名稱 主題 門檻`（每次 sub 建立新的監聽者，名稱不重複）、`unsub 名稱`（找不到印 `no such listener`）、`pub 主題 值`：依訂閱順序通知訂閱該主題的監聽者，沒有人訂閱時印 `no subscribers`。

## 輸入說明

第一行 q（1 ≤ q ≤ 100），接著 q 行指令（主題與名稱是不含空白的英文，|值| ≤ 10⁶，|門檻| ≤ 10⁶）。

## 輸出說明

依指令輸出。
