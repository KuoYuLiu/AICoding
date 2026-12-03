## 題目敘述

下面的程式想算出 n 個數的總和，但答案總是最後一個數：

```python
n = int(input())
for _ in range(n):
    total = 0
    total += int(input())
print(total)
```

請修正。

## 輸入說明

第一行 n（1 ≤ n ≤ 100），接下來 n 行各一個整數。

## 輸出說明

一行。

## 提示

試著在迴圈中加一行 `print(total)` 觀察每一輪的值。
