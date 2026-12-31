---
title: Adding up and counting
summary: Set a starting value before the loop, then add to it or count inside the loop. Where it starts, and at what value, decides whether the result is right.
links:
  - title: Python tutorial: for statements
    url: https://docs.python.org/3/tutorial/controlflow.html#for-statements
  - title: Python docs: built-in function sum()
    url: https://docs.python.org/3/library/functions.html#sum
---
## Key points

- Three steps: set the starting value **before the loop** → update it **inside the loop** → use the result **after the loop**.
- A sum usually starts at 0 and a product at 1. To find the largest value, you can start with the first value.
- Counting: `count += 1` when the condition is true.
- If the starting value is set inside the loop, it is reset every round and only the last round remains.

## Example

```python
scores = [70, 85, 92, 58]
passed = 0
for s in scores:
    if s >= 60:
        passed += 1
print("passed:", passed)   # 3
```

## Common mistakes

- Putting `passed = 0` inside the loop, so the result is always 0 or 1.
- Starting a product at 0, so the result is always 0.
- Printing inside the loop, which gives many lines. If the problem wants only the final answer, put `print` outside the loop (not indented).

## Check yourself

1. To multiply a list of numbers together, what should the starting value be?
2. In the example, what does the output look like if `print` is indented inside the for loop?
