---
title: Two-dimensional lists
summary: A list of lists can hold a table or matrix. grid[i][j] is row i, column j; use nested loops to visit every cell.
links:
  - title: Python tutorial: Nested lists
    url: https://docs.python.org/3/tutorial/introduction.html#lists
  - title: Python tutorial: Nested list comprehensions
    url: https://docs.python.org/3/tutorial/datastructures.html#nested-list-comprehensions
---
## Key points

- `grid = [[1, 2, 3], [4, 5, 6]]` has 2 rows and 3 columns. `grid[1][0]` is 4 (row first, then column).
- The number of rows is `len(grid)`, and the number of columns is `len(grid[0])`.
- To visit every cell, the outer loop goes over rows and the inner loop over columns.
- Make a table of r rows and c columns filled with 0: `[[0] * c for _ in range(r)]`.
- Do **not** write `[[0] * c] * r`: every row is then the same list, so changing one cell changes that whole column.

## Example

```python
seats = [["A1", "A2"], ["B1", "B2"], ["C1", "C2"]]
for r in range(len(seats)):
    for c in range(len(seats[r])):
        print(seats[r][c], end=" ")
    print()
print(seats[2][1])   # C2
```

## Common mistakes

- Swapping the row and column indexes, which gives `IndexError` or the wrong value.
- When reading a table, `split()` and convert each row separately, store it as a new list, then `append` it to the table.
- Rows copied with `* r` share one list (see the key points above).

## Check yourself

1. How many rows and columns does `[[1, 2], [3, 4], [5, 6]]` have? What is `[2][0]`?
2. To add up each row, in which loop do you reset the total?
