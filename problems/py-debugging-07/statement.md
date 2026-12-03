## 題目敘述

小華寫了找最大值的程式，但所有數都是負數時答案錯了：

```python
nums = list(map(int, input().split()))
best = 0
for x in nums:
    if x > best:
        best = x
print(best)
```

請修正（不要用 `max`）。

## 輸入說明

一行，至少一個整數（-10⁹ 到 10⁹）。

## 輸出說明

一行。

## 提示

初始值 0 在什麼情況下會出問題？改成什麼比較安全？
