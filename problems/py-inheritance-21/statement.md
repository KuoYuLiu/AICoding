## 題目敘述

父類別 `Unit(name, hp, atk)` 提供 `alive()`、`take(damage)` 與 `act(enemies)`（攻擊 hp 最低的活著的敵人，同 hp 取先出現的；造成 atk 傷害）。子類別：
- `Archer`：攻擊 hp 最高的活著的敵人（同 hp 取先出現的）；
- `Knight`：受到的傷害減 3（最少 1）；
- `Healer`：不攻擊，改為替己方 hp 最低的活著的隊友（含自己，同 hp 取先出現的）補 atk 點 hp。

兩隊輪流行動：A 隊每個活著的單位依序行動，再換 B 隊，算一回合。一隊全滅時印出 `勝利隊伍 wins in 回合數`；超過 100 回合印 `draw`。

## 輸入說明

第一行 a、b（各 1–5），接下來 a 行是 A 隊、b 行是 B 隊：`種類 名字 hp atk`，種類是 unit、archer、knight、healer。

## 輸出說明

一行。
