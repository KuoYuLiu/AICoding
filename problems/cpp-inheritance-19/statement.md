## 題目敘述

抽象類別 `Account`（帳號、餘額）定義 `withdraw(x)`：呼叫子類別的 `canWithdraw(x)` 決定能不能提款；另有抽象方法 `type()` 與 `monthEnd()`。子類別 `Checking`（透支額度 L：提款後餘額不能低於 −L；月底若餘額為負，扣 10 元手續費）與 `Savings`（年利率改成月利率 r%：不能透支；月底餘額增加 餘額 × r ÷ 100，整數除法）。指令：

- `open checking 帳號 L`、`open savings 帳號 r`：印 `opened`，帳號已存在印 `exists`
- `deposit 帳號 x`：印 `ok`
- `withdraw 帳號 x`：印 `ok` 或 `fail`
- `transfer 甲 乙 x`：從甲提款成功才存入乙，印 `ok` 或 `fail`（甲乙不同）
- `month`：依開戶順序對每個帳戶做月底處理，不輸出
- `show 帳號`：印 `帳號 checking 或 savings 餘額`

指令裡的帳號不存在時印 `no account`。

## 輸入說明

第一行 q（1 ≤ q ≤ 100），接著 q 行指令（帳號是不含空白的英文數字，0 ≤ x, L ≤ 10⁶，0 ≤ r ≤ 10）。

## 輸出說明

除了 month 之外，每個指令一行。

## 提示

提款流程寫在父類別一次就好，「能不能提」交給子類別決定。
