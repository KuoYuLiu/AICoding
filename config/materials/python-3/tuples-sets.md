---
title: 元組與集合
summary: tuple 是不能修改的一組值，可以一次拆開給多個變數；set 會自動去除重複，並能做交集、聯集、差集。
links:
  - title: Python 官方教學：元組和序列
    url: https://docs.python.org/zh-tw/3/tutorial/datastructures.html#tuples-and-sequences
  - title: Python 官方教學：集合
    url: https://docs.python.org/zh-tw/3/tutorial/datastructures.html#sets
---
## 重點

- tuple：`point = (3, 4)`，建立後不能改；拆開 `x, y = point`。
- 函式可以用 tuple 一次回傳多個值：`return low, high`。
- set：`s = {1, 2, 3}`，空集合要寫 `set()`（`{}` 是空字典）。
- set 沒有順序、不會重複：`set([3, 1, 3])` 是 `{1, 3}`。
- 集合運算：`a & b` 交集、`a | b` 聯集、`a - b` 差集；`x in s` 查詢很快。
- 要印出排好順序的結果時用 `sorted(s)`。

## 範例

```python
size = (1920, 1080)
w, h = size
print(w * h)
club_a = {"小美", "阿傑", "大雄"}
club_b = {"阿傑", "小花"}
print(sorted(club_a & club_b))   # ['阿傑']
print(len(club_a | club_b))      # 4
```

## 常見錯誤

- 想修改 tuple：`size[0] = 1280` 會出現 `TypeError`。
- 直接印 set，順序和題目要求不同：先 `sorted()` 再印。
- 只有一個元素的 tuple 要加逗號：`(5,)`。

## 自我檢查

1. `len(set("hello"))` 是多少？
2. 兩個集合都有的元素要用哪個運算子？
