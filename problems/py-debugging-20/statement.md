## 題目敘述

下面的程式想算出 1 + 2 + … + n，但執行時出現 `RecursionError: maximum recursion depth exceeded`：

```python
def total(n):
    return n + total(n - 1)
```

請修正遞迴（加上終止條件），讓 `total(0)` 回傳 0。n 最大到 900（Python 預設遞迴深度約 1000）。若 n 是負數，印 `n 不可為負`，不要呼叫遞迴。

## 輸入說明

一行，整數 n（-100 ≤ n ≤ 900）。

## 輸出說明

一行。
