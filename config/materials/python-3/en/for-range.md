---
title: for loops and range
summary: for takes each value in turn and repeats. range(a, b) starts at a and does not include b; range(a, b, step) sets the step.
links:
  - title: Python tutorial: for statements
    url: https://docs.python.org/3/tutorial/controlflow.html#for-statements
  - title: Python tutorial: the range() function
    url: https://docs.python.org/3/tutorial/controlflow.html#the-range-function
---
## Key points

- `for variable in values:` puts each value into the variable in turn and runs the indented lines once for each.
- `range(5)` gives 0, 1, 2, 3, 4 (5 numbers, **not including 5**).
- `range(a, b)` goes from a to b-1. `range(a, b, step)` adds step each time, and step can be negative (counting down).
- To repeat something n times, write `for i in range(n):`.
- You can also go through a string or list directly: `for ch in "abc":`.

## Example

```python
for i in range(3):
    print("round", i)          # i is 0, 1, 2
for k in range(10, 0, -3):
    print(k, end=" ")          # 10 7 4 1
```

## Common mistakes

- Writing `range(n)` to go from 1 to n: it goes from 0 to n-1. To include n, write `range(1, n + 1)`.
- Forgetting the negative step when counting down. `range(10, 0)` does not run at all.
- Not indenting the lines in the loop, so they run only once.

## Check yourself

1. Which numbers does `range(2, 11, 2)` give?
2. How do you write range to print 5, 4, 3, 2, 1?
