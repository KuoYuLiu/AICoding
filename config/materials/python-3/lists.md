---
title: 串列 list
summary: list 用一個名字存放多個值，可以用索引取值、append 加入、len 算長度，並用 for 一個一個走訪。
links:
  - title: Python 官方教學：串列
    url: https://docs.python.org/zh-tw/3/tutorial/introduction.html#lists
  - title: Python 官方教學：進一步了解串列
    url: https://docs.python.org/zh-tw/3/tutorial/datastructures.html#more-on-lists
---
## 重點

- 建立：`nums = [3, 1, 4]`，空串列 `[]`。
- 索引與切片和字串一樣：`nums[0]`、`nums[-1]`、`nums[1:3]`。
- 串列可以修改：`nums[0] = 10`、`nums.append(5)`（加到最後）、`nums.pop()`（拿掉最後一個）。
- `len(nums)`、`sum(nums)`、`max(nums)`、`min(nums)` 很常用。
- 走訪：`for x in nums:` 拿值；需要位置時用 `for i in range(len(nums)):` 或 `for i, x in enumerate(nums):`。
- 一行讀入多個整數：`nums = list(map(int, input().split()))`。

## 範例

```python
fruits = ["蘋果", "香蕉"]
fruits.append("芒果")
fruits[1] = "葡萄"
for i, name in enumerate(fruits):
    print(i, name)
print(len(fruits))   # 3
```

## 常見錯誤

- 索引超出範圍：長度 3 的串列最後一個是 `[2]`。
- `nums = nums.append(5)` 會讓 nums 變成 `None`：`append` 直接修改串列，不回傳新串列。
- 邊走訪邊刪除元素會跳過某些值，可以改成建立新串列。

## 自我檢查

1. `[5, 6, 7][-2]` 是多少？
2. 想從空串列開始，把讀到的值一個一個加進去，要用哪個方法？
