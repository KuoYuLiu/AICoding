---
title: 比較與邏輯運算
summary: 比較運算（== != < > <= >=）得到 True 或 False；用 and、or、not 把多個條件組合起來。
links:
  - title: Python 官方文件：比較運算
    url: https://docs.python.org/zh-tw/3/library/stdtypes.html#comparisons
  - title: Python 官方文件：布林運算 and、or、not
    url: https://docs.python.org/zh-tw/3/library/stdtypes.html#boolean-operations-and-or-not
  - title: Python 官方教學：更多關於條件
    url: https://docs.python.org/zh-tw/3/tutorial/datastructures.html#more-on-conditions
---
## 重點

- `==` 是「是否相等」，`!=` 是「是否不相等」；一個等號 `=` 是指定。
- 比較的結果是布林值 `True` 或 `False`，可以存進變數，也可以直接放進 `if`。
- `and`：兩邊都成立才成立；`or`：有一邊成立就成立；`not`：反過來。
- Python 可以連續比較：`0 <= score <= 100` 等於 `0 <= score and score <= 100`。
- 字串也能比較，依字元順序比（`"apple" < "banana"` 是 True），而且大小寫不同。

## 範例

```python
temp = 28
is_hot = temp >= 30
print(is_hot)                      # False
weekend = True
print(weekend and not is_hot)      # True
print(10 <= temp <= 35)            # True
```

## 常見錯誤

- 在條件裡寫成 `if x = 3:`，會出現語法錯誤。
- `x == 1 or 2` 永遠成立：要寫 `x == 1 or x == 2`，或 `x in (1, 2)`。
- 拿字串 `"10"` 和數字 `10` 比較，結果是不相等（型別不同）。

## 自我檢查

1. `not (3 > 5) and 2 == 2` 的結果是什麼？
2. 「年齡在 13 到 19 歲之間（含）」要怎麼寫成一個條件？
