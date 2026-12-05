## 題目敘述

父類別 `Character(name, hp, atk)`：`attack(other)` 讓對方 hp 減少 atk；`alive()` 回傳 hp > 0。子類別：`Warrior` 受到攻擊時傷害減半（無條件捨去）；`Mage` 攻擊力加倍但每攻擊一次自己扣 5 hp。讀入兩個角色，從第一個開始輪流攻擊，直到有人倒下（攻擊後 hp ≤ 0，包括 Mage 自己扣血倒下）。印出每回合 `攻擊者 -> 被攻擊者 被攻擊者剩餘hp`，最後印 `勝利者 wins`。

## 輸入說明

兩行，各為 `種類 名字 hp atk`，種類是 warrior、mage、character（1 ≤ hp, atk ≤ 1000）。

## 輸出說明

若干行。
