---
title: Variables and assignment
summary: A variable is a name that holds a value; = stores the value on the right in the name on the left. It is not "equals" in maths.
links:
  - title: Python tutorial: Using Python as a calculator (variables)
    url: https://docs.python.org/3/tutorial/introduction.html#numbers
  - title: Python tutorial: First steps towards programming (multiple assignment)
    url: https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming
---
## Key points

- `x = 5` means "store 5 in the name x". The right side is worked out first, then stored on the left.
- You can assign to the same variable again. The new value replaces the old one.
- `x = x + 1` means "take the current value of x, add 1, and store it back in x". This is very common in programs.
- Names can use letters, digits and underscores, but cannot start with a digit. Upper and lower case are different. Meaningful names (such as `price` or `count`) are easier to read than `a` or `b`.
- Assign several at once: `a, b = 1, 2`. Swap two variables: `a, b = b, a`.

## Example

```python
apples = 3
apples = apples + 2   # work out 3 + 2, then store it in apples
print(apples)         # 5
left, right = "L", "R"
left, right = right, left
print(left, right)    # R L
```

## Common mistakes

- Using a variable before giving it a value: `NameError: name 'x' is not defined`.
- Misspelling a name (`totla` instead of `total`). Python treats it as a different variable.
- Mixing up `=` (assign) and `==` (compare whether two values are equal).

## Check yourself

1. After `n = 4`, `n = n * 2` and `n = n - 1`, what is n?
2. How do you swap `a` and `b` without a third variable?
