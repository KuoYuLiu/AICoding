## 題目敘述

父類別 `Character`（名字、生命值 hp、攻擊力 atk），方法 `attackPower()` 回傳這次的傷害（預設 atk），`takeDamage(d)` 扣血並回傳實際扣的量（預設 d）。子類別：`Warrior` 覆寫 `takeDamage`，實際傷害 = d − 3，但至少 1；`Mage` 覆寫 `attackPower`，每第 3 次攻擊（第 3、6、9…次）傷害加倍；`Archer` 不覆寫任何方法。兩位角色輪流攻擊，第一位先攻，直到有人 hp ≤ 0。每次攻擊印 `攻擊者 hits 防守者 for 實際傷害 (hp 剩餘生命)`（剩餘生命小於 0 時印 0），最後印 `勝利者 wins`。

## 輸入說明

兩行，各為 `種類 名字 hp atk`（種類是 warrior、mage、archer；1 ≤ hp ≤ 100，1 ≤ atk ≤ 20）。

## 輸出說明

依對戰過程輸出。
