---
title: Types and conversion
summary: Values have types such as int, float and str. Convert with int(), float() and str(); values of different types cannot always be mixed.
links:
  - title: Python docs: numeric types int and float
    url: https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex
  - title: Python docs: built-in function int()
    url: https://docs.python.org/3/library/functions.html#int
  - title: Python docs: built-in function float()
    url: https://docs.python.org/3/library/functions.html#float
---
## Key points

| Type | Examples | Used for |
| --- | --- | --- |
| `int` | `7`, `-3` | whole numbers |
| `float` | `3.14`, `2.0` | numbers with decimals |
| `str` | `"hello"`, `"42"` | text |
| `bool` | `True`, `False` | true or false |

- `type(x)` tells you the type of x.
- `int("42")` turns a string into a whole number, `float("2.5")` into a decimal number, and `str(42)` turns a number into a string.
- `int(3.9)` **cuts off the decimals** and gives 3. It does not round.
- To read several numbers on one line, people often write `a, b = map(int, input().split())`: `map` applies `int()` to every value.

## Example

```python
age_text = "18"
age = int(age_text)
print(age + 1)           # 19
print("Next year: " + str(age + 1))
print(int(7.8), float(3))  # 7 3.0
```

## Common mistakes

- `int("3.5")` gives `ValueError`. If the string has a decimal point, use `float()` first.
- Adding a string and a number: `"Score: " + 90` gives `TypeError`. Use `str(90)` or an f-string.
- Printing `5.0` when the problem wants the whole number `5`. Check whether you used `/` or `float()`.

## Check yourself

1. What are the results of `int("8") + int("2")` and `"8" + "2"`?
2. Which function do you use to convert input that may have decimals?
