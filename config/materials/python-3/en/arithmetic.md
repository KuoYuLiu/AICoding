---
title: Arithmetic
summary: What + - * / // % ** do: / always gives a float, // is integer division (rounds down), and % is the remainder.
links:
  - title: Python tutorial: Using Python as a calculator (numbers)
    url: https://docs.python.org/3/tutorial/introduction.html#numbers
  - title: Python docs: operator precedence
    url: https://docs.python.org/3/reference/expressions.html#operator-precedence
---
## Key points

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `+ - *` | add, subtract, multiply | `6 * 7` | `42` |
| `/` | divide; the result is always a float | `7 / 2` | `3.5` |
| `//` | integer division, rounds down | `7 // 2` | `3` |
| `%` | remainder | `7 % 2` | `1` |
| `**` | power | `2 ** 10` | `1024` |

- Multiplication and division come before addition and subtraction, and `**` comes first. If you are not sure, add parentheses.
- `x % 2 == 0` checks for an even number. `n % 10` gives the last digit, and `n // 10` removes the last digit.
- Short forms: `x += 3` is the same as `x = x + 3`. `-=` and `*=` work the same way.

## Example

```python
minutes = 135
print(minutes // 60, "h", minutes % 60, "min")  # 2 h 15 min
print(10 / 4, 10 // 4)                          # 2.5 2
print((2 + 3) * 4, 2 + 3 * 4)                   # 20 14
```

## Common mistakes

- Using `/` when the problem wants a whole number, so `5.0` is printed.
- `//` rounds down for negative numbers too: `-7 // 2` is `-4`, not `-3`.
- Forgetting parentheses: an average is `(a + b) / 2`, not `a + b / 2`.

## Check yourself

1. What are `17 // 5` and `17 % 5`?
2. How do you use `%` to check whether a number is a multiple of 3?
