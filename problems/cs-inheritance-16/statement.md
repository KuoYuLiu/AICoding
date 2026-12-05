## 題目敘述

抽象類別 `Vehicle`（車牌，抽象方法 `fee(hours)`）。子類別：`Car` 每小時 30 元、第一小時免費；`Motorcycle` 每小時 10 元、最多收 100 元；`Truck` 每小時 50 元、最少收 100 元；`ElectricCar` 繼承 `Car`，費用是 Car 算出來的一半（整數除法）。印出每台 `車牌 費用`，最後一行印 `total 總收入`，再印 `max 收費最高的車牌`（相同時取先出現的）。

## 輸入說明

第一行 n（1 ≤ n ≤ 50），接著 n 行 `種類 車牌 時數`，種類是 car、motorcycle、truck、electric（1 ≤ 時數 ≤ 72）。

## 輸出說明

n + 2 行。
