---
title: Output with print
summary: print shows values on the screen. It puts one space between values and ends the line; sep and end change that.
links:
  - title: Python tutorial: First steps towards programming (using print)
    url: https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming
  - title: Python docs: built-in function print()
    url: https://docs.python.org/3/library/functions.html#print
---
## Key points

- `print(value)` shows the value and then moves to a new line.
- To print several values, separate them with commas: `print(a, b)`. By default there is **one space** between values.
- `sep` sets what goes between the values. `end` sets what is printed at the end (the default is a new line, `\n`).
- Text needs quotation marks. A word without quotation marks is a variable name, so its value is printed.

## Example

```python
name = "Mia"
print("Hello", name)            # Hello Mia
print("2026", "12", "31", sep="/")  # 2026/12/31
print("Loading", end="...")
print("done")                   # Loading...done
```

## Common mistakes

- The required output has no spaces, but `print(a, b)` adds one. Use `sep=""` or join the text first.
- Printing extra words, such as `print("The answer is", x)`. The judge compares only what the problem asks for, so extra text is marked wrong.
- Writing `Print` instead of `print`: Python treats upper and lower case as different.

## Check yourself

1. What does `print("A", "B", sep="-")` print?
2. Which parameter do you change so that two `print` calls show their results on the same line?
