## 題目敘述

定義 `Employee(name, salary)`、`Manager(Employee)`（多了 `team` 串列與 `add(emp)`）、`Director(Manager)`（年終另加 100000）。每個類別有 `bonus()`：Employee 是 salary 的 1 倍、Manager 是 2 倍加上每位組員 5000、Director 是 Manager 的算法再加 100000。讀入員工資料與組員關係，依獎金由高到低（同額依名字）印出 `名字 獎金`。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），接下來 n 行 `種類 名字 月薪`；再一行 m，接下來 m 行 `主管 組員`（主管一定是 manager 或 director）。

## 輸出說明

n 行。
