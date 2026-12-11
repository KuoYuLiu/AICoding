---
title: 排序與搜尋
summary: 用 sorted 或 sort 排序（可用 key 指定依據、reverse 反向）；搜尋可以一個一個找（線性搜尋），已排序的資料可以用二分搜尋。
links:
  - title: Python 官方文件：排序技術
    url: https://docs.python.org/zh-tw/3/howto/sorting.html
  - title: Python 官方文件：內建函式 sorted()
    url: https://docs.python.org/zh-tw/3/library/functions.html#sorted
  - title: Python 官方文件：bisect 二分搜尋
    url: https://docs.python.org/zh-tw/3/library/bisect.html
---
## 重點

- `sorted(資料)` 回傳排好的**新串列**；`lst.sort()` 直接排序原串列、回傳 `None`。
- `reverse=True` 由大到小。
- `key=` 指定依據：`sorted(words, key=len)` 依長度；`key=lambda p: p[1]` 依每筆的第 2 個值。
- 多個條件：`key=lambda p: (-p[1], p[0])` 先依第 2 個值由大到小，相同再依第 1 個值由小到大。
- 線性搜尋：從頭一個一個比，找到就停。`x in lst`、`lst.index(x)` 也是這樣做的。
- 二分搜尋：資料**已排序**時，每次看中間，把範圍砍一半。

## 範例

```python
cities = [("台中", 285), ("基隆", 36), ("高雄", 273)]
by_people = sorted(cities, key=lambda c: c[1], reverse=True)
print([name for name, _ in by_people])   # ['台中', '高雄', '基隆']
print(sorted("dcab"))                    # ['a', 'b', 'c', 'd']
```

## 常見錯誤

- `lst = lst.sort()` 讓 lst 變成 `None`。
- 字串數字排序：`sorted(["10", "9"])` 是 `['10', '9']`（依字元比），要先轉成數字。
- 二分搜尋的左右界更新錯誤（`mid` 沒有 +1 或 -1）造成無限迴圈。

## 自我檢查

1. `sorted([3, 1, 2], reverse=True)` 是什麼？
2. 為什麼二分搜尋前資料一定要先排序？
