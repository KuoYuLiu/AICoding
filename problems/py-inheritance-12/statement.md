## 題目敘述

定義三層類別：`Animal(name)` 有 `describe()` 回傳 `名字是動物`；`Mammal(Animal)` 覆寫成 `super().describe()` 加上 `，是哺乳類`；`Dog(Mammal)` 再加上 `，是狗`。讀入種類與名字，印出 `describe()`，下一行印出該類別的繼承順序（`類別.__mro__` 中各類別的 `__name__`，用 ` > ` 連接，不含 object）。

## 輸入說明

一行，種類（animal、mammal、dog）與名字。

## 輸出說明

兩行。
