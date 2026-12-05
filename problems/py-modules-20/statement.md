## 題目敘述

用 `from collections import deque` 模擬排隊：指令 `join x`（x 排到隊尾）、`vip x`（x 插到隊首）、`serve`（隊首的人離開並印出名字，沒人就印 `empty`）、`rotate k`（把隊伍向右轉 k 次：隊尾的人移到隊首，k 次），最後印出剩下的隊伍（空白隔開，沒人印 `empty`）。

## 輸入說明

第一行指令數 q（1 ≤ q ≤ 1000），接下來 q 行指令。

## 輸出說明

每個 serve 一行，最後一行剩下的隊伍。
