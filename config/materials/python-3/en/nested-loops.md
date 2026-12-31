---
title: Nested loops
summary: A loop inside a loop: for each step of the outer loop, the inner loop runs completely from the start. Often used for "every cell in every row".
links:
  - title: Python tutorial: for statements
    url: https://docs.python.org/3/tutorial/controlflow.html#for-statements
  - title: Python Tutor: watch a program run step by step
    url: https://pythontutor.com/visualize.html
---
## Key points

- Outer `for i in range(3)`, inner `for j in range(4)`: the inner lines run 3 × 4 = 12 times.
- The inner range can depend on the outer variable, such as `range(i + 1)`. This lets you draw a triangle.
- To end the line after each row, use `print(..., end="")` in the inner loop, then `print()` after the inner loop (at the outer loop's indentation).
- Use different variable names for the two loops (such as i and j).

## Example

```python
for row in range(1, 4):
    for col in range(row):
        print("#", end="")
    print()
# prints:
# #
# ##
# ###
```

## Common mistakes

- Wrong indentation for the `print()` that ends the line: in the inner loop it breaks after every cell, and outside both loops it breaks only once.
- Using the same variable name in both loops, so they overwrite each other.
- A variable that starts again for each row (such as a row total) must be reset inside the outer loop, before the inner loop.

## Check yourself

1. If the outer loop runs 5 times and the inner loop runs `range(row)` (row from 1 to 5), how many times does the inner part run in total?
2. What do you change in the example to print 3 # in every row?
