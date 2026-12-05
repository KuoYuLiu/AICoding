## 題目敘述

定義 `class Stack(list)`，繼承 Python 的 `list`，新增方法 `push(x)`（就是 append）、`peek()`（回傳最後一個，空的回傳 None）。因為繼承了 list，`len()`、`pop()`、印出內容都可以直接用。讀入指令 `push x`、`pop`、`peek`、`size`，印出 pop、peek、size 的結果（pop 空堆疊時印 `empty`），最後印出 `list(堆疊)`。

## 輸入說明

第一行 q（1 ≤ q ≤ 100），接下來 q 行指令。

## 輸出說明

若干行。
