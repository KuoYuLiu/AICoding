## 題目敘述

定義父類別 `Employee(name, base)`，方法 `salary()` 回傳 base。子類別 `Manager` 的 salary 是 base × 1.5 加 10000；`Intern` 的 salary 是 base 的一半。讀入 n 位員工（`種類 名字 底薪`，種類是 employee、manager、intern），用同一個迴圈呼叫 `salary()`，印出 `名字 薪水`（整數，用 `int()` 去掉小數），最後印出總薪資。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），接下來 n 行。

## 輸出說明

n + 1 行。
