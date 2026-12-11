---
title: 二維串列
summary: 串列裡放串列可以表示表格或矩陣；grid[i][j] 是第 i 列第 j 行，用巢狀迴圈走訪每一格。
links:
  - title: Python 官方教學：巢狀串列
    url: https://docs.python.org/zh-tw/3/tutorial/introduction.html#lists
  - title: Python 官方教學：巢狀的串列綜合運算
    url: https://docs.python.org/zh-tw/3/tutorial/datastructures.html#nested-list-comprehensions
---
## 重點

- `grid = [[1, 2, 3], [4, 5, 6]]` 是 2 列 3 行；`grid[1][0]` 是 4（先列後行）。
- 列數是 `len(grid)`，行數是 `len(grid[0])`。
- 走訪每一格：外層跑列、內層跑行。
- 建立 r 列 c 行、全是 0 的表格：`[[0] * c for _ in range(r)]`。
- **不要**寫 `[[0] * c] * r`：每一列會是同一個串列，改一格整行都跟著變。

## 範例

```python
seats = [["A1", "A2"], ["B1", "B2"], ["C1", "C2"]]
for r in range(len(seats)):
    for c in range(len(seats[r])):
        print(seats[r][c], end=" ")
    print()
print(seats[2][1])   # C2
```

## 常見錯誤

- 列與行的索引順序寫反，出現 `IndexError` 或拿到錯的值。
- 讀入表格時每一列要各自 `split()` 再轉型，存成一個新的串列再 `append` 進表格。
- 用 `* r` 複製出來的列共用同一個串列（見上面重點）。

## 自我檢查

1. `[[1, 2], [3, 4], [5, 6]]` 有幾列幾行？`[2][0]` 是多少？
2. 想算每一列的總和，總和變數要在哪一層迴圈重設？
