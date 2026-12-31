---
title: Comparison and logic
summary: Comparisons (== != < > <= >=) give True or False; and, or and not combine several conditions.
links:
  - title: Python docs: comparisons
    url: https://docs.python.org/3/library/stdtypes.html#comparisons
  - title: Python docs: Boolean operations and, or, not
    url: https://docs.python.org/3/library/stdtypes.html#boolean-operations-and-or-not
  - title: Python tutorial: More on conditions
    url: https://docs.python.org/3/tutorial/datastructures.html#more-on-conditions
---
## Key points

- `==` means "is equal to" and `!=` means "is not equal to". A single `=` assigns a value.
- A comparison gives the Boolean value `True` or `False`. You can store it in a variable or use it directly in an `if`.
- `and`: true only when both sides are true. `or`: true when at least one side is true. `not`: the opposite.
- Python lets you chain comparisons: `0 <= score <= 100` is the same as `0 <= score and score <= 100`.
- Strings can be compared too, character by character (`"apple" < "banana"` is True). Upper and lower case are different.

## Example

```python
temp = 28
is_hot = temp >= 30
print(is_hot)                      # False
weekend = True
print(weekend and not is_hot)      # True
print(10 <= temp <= 35)            # True
```

## Common mistakes

- Writing `if x = 3:` in a condition is a syntax error.
- `x == 1 or 2` is always true. Write `x == 1 or x == 2`, or `x in (1, 2)`.
- Comparing the string `"10"` with the number `10`: they are not equal, because the types are different.

## Check yourself

1. What is the result of `not (3 > 5) and 2 == 2`?
2. How do you write "age is from 13 to 19, including both" as one condition?
