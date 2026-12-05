## 題目敘述

有兩個一開始是空的集合 A、B。依序讀入指令：
- `add A x`／`add B x`：把 x 加入集合；
- `remove A x`／`remove B x`：把 x 移除（不存在就忽略）；
- `show and`／`show or`／`show minus`：印出 A∩B、A∪B、A−B，由小到大、空白隔開，空集合印 `empty`。

## 輸入說明

第一行指令數 q（1 ≤ q ≤ 200），接下來 q 行指令，x 是整數。

## 輸出說明

每個 show 一行。
