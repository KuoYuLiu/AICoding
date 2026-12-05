## 題目敘述

請定義類別 `Account`：`__init__(self, owner, balance=0)`；`deposit(x)` 存款；`withdraw(x)` 在餘額足夠時扣款並回傳 True，不夠時不扣款並回傳 False。讀入戶名與指令，提款失敗時印 `餘額不足`，最後印出 `戶名 餘額`。

## 輸入說明

第一行戶名，第二行 q（1 ≤ q ≤ 100），接下來 q 行 `d x` 或 `w x`。

## 輸出說明

若干行。
