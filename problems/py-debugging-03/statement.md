## 題目敘述

下面的程式想印出 1 到 n，但總是少印最後一個數：

```python
n = int(input())
for i in range(1, n):
    print(i)
```

請修正。

## 輸入說明

一行，整數 n（1 ≤ n ≤ 100）。

## 輸出說明

n 行。

## 提示

`range(1, n)` 會產生哪些數？可以先用 `print(list(range(1, 5)))` 觀察。
