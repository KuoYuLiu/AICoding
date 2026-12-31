---
title: Formatted output
summary: An f-string puts variables inside text, and a format after the colon controls decimals, width and alignment, for example f"{x:.2f}".
links:
  - title: Python tutorial: formatted string literals (f-strings)
    url: https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals
  - title: Python docs: format specification mini-language
    url: https://docs.python.org/3/library/string.html#formatspec
---
## Key points

- Put `f` before the string and write a variable or expression inside the braces: `f"{count} in total"`.
- Write the format after a colon:
  - `{x:.2f}`: round to 2 decimals (always shows 2 decimals, such as `3.10`).
  - `{n:5}`: at least 5 characters wide. `{s:>5}` aligns right, `{s:<5}` left, `{s:^5}` centre.
  - `{n:05}`: fill with zeros in front up to 5 digits.
  - `{n:,}`: a comma every three digits.
- `round(x, 2)` only rounds the number. It may print as `3.1`, not always with two decimals. Use a format when you need a fixed number of decimals.

## Example

```python
price = 12.5
item = "tea"
print(f"{item} costs {price:.2f} dollars")  # tea costs 12.50 dollars
print(f"[{item:>5}]")                       # [  tea]
print(f"{7:03}")                            # 007
```

## Common mistakes

- Forgetting the `f` before the string, so `{price}` itself is printed.
- Printing many decimals when the problem wants 1: use `:.1f`.
- Leaving out the colon: write `{x:.2f}`, not `{x.2f}`.

## Check yourself

1. What does `f"{3.14159:.3f}"` give?
2. How do you write a format that aligns a number to the right in 6 characters?
