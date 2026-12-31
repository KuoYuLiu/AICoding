---
title: Debugging and edge cases
summary: Read the type and line number in an error message, watch variables with print, and test special cases such as 0, negatives, empty input and the maximum.
links:
  - title: Python tutorial: Errors and exceptions
    url: https://docs.python.org/3/tutorial/errors.html
  - title: Python docs: built-in exceptions
    url: https://docs.python.org/3/library/exceptions.html
  - title: Python Tutor: watch a program run step by step
    url: https://pythontutor.com/visualize.html
---
## Key points

- Read an error message from the **last line**: the error type is before the colon and the explanation after it. The `line number` above it shows where it happened.
- Common error types:
  - `SyntaxError` / `IndentationError`: the code or indentation is written wrongly, and the program has not started.
  - `NameError`: a name that is not defined (or is misspelled).
  - `TypeError`: a type cannot be used this way, such as a string plus a number.
  - `ValueError`: the value itself is not suitable, such as `int("abc")`.
  - `IndexError` / `KeyError`: the index or key does not exist.
  - `ZeroDivisionError`: dividing by 0.
- Print variables along the way with `print` to see which step differs from what you expect (remove these lines before you submit).
- Passing the examples does not mean everything is right. Try the smallest value, 0, negative numbers, a single item, all items the same, and very large numbers.

## Example

```python
data = [4, 8, 15]
total = 0
for x in data:
    total += x
    print("now x =", x, "total =", total)   # for debugging; delete it later
```

## Common mistakes

- Guessing from the first line of the error message without reading the error type on the last line.
- Forgetting to delete the debugging `print`, so the extra output is marked wrong.
- Thinking you are done when the examples pass, without considering special cases.

## Check yourself

1. When you see `ValueError: invalid literal for int() with base 10: '3.5'`, which line and which value do you check first?
2. What does your program print when the input is 0 or has only one item?
