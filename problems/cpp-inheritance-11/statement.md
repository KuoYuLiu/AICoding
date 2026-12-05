## 題目敘述

三層繼承：`Animal` → `Bird` → `Penguin`。每一層都有 `kind()`、`canFly()`、`move()`：Animal 是 `animal`、不能飛、`walks`；Bird 是 `bird`、能飛、`flies`；Penguin 的 `kind()` 要呼叫父類別的版本，回傳 `penguin, a kind of bird`，不能飛、`swims`。`describe()` 只寫在 Animal，回傳 `名字 is 種類, can fly 或 cannot fly, 移動方式`。讀入 n 隻動物，印出 describe()。

## 輸入說明

第一行 n（1 ≤ n ≤ 20），接著 n 行 `animal 名字`、`bird 名字` 或 `penguin 名字`。

## 輸出說明

n 行。
