## 題目敘述

下面的二分搜尋想找出已排序串列中第一個「大於等於 x」的位置，但在某些情況下會無窮迴圈或答錯：

```python
def lower_bound(a, x):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid
        else:
            hi = mid - 1
    return lo
```

請寫出正確版本：若所有元素都小於 x，回傳 `len(a)`。對每個查詢印出結果。

## 輸入說明

第一行 n（1 ≤ n ≤ 10⁵），第二行 n 個非遞減整數，第三行 q（1 ≤ q ≤ 1000），接下來 q 行各一個 x。

## 輸出說明

q 行。

## 提示

手動追蹤 `a = [1, 3]`、x = 3 的每一步 lo、hi、mid。
