## 題目敘述

下面的程式想印出每個數與「下一個數」的差，但出現 `IndexError: list index out of range`：

```python
nums = list(map(int, input().split()))
for i in range(len(nums)):
    print(nums[i + 1] - nums[i])
```

請修正。只有一個數時，沒有任何差，請印 `無`。

## 輸入說明

一行，至少一個整數。

## 輸出說明

若干行。

## 提示

最後一個 i 是多少？那時 `nums[i + 1]` 存在嗎？
