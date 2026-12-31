---
title: Recursion
summary: A function calls itself to solve a smaller problem of the same kind. It needs a base case that stops, and every call must get closer to it.
links:
  - title: Python tutorial: Defining functions
    url: https://docs.python.org/3/tutorial/controlflow.html#defining-functions
  - title: Python Tutor: watch recursion run step by step
    url: https://pythontutor.com/visualize.html
---
## Key points

- Recursion has two parts:
  1. **Base case**: when the problem is small enough to answer directly, just `return`.
  2. **Recursive step**: make the problem a little smaller, call the function itself, and build the answer from the result.
- Ask yourself: "If I already had the answer to the problem one size smaller, how would I use it to get this answer?"
- Each call has its own parameters and variables, and results are passed back one level at a time.
- Without a base case, or if the problem does not get smaller, you get `RecursionError: maximum recursion depth exceeded`.

## Example

```python
def countdown(n):
    if n == 0:            # base case
        print("Go!")
        return
    print(n)
    countdown(n - 1)      # a smaller problem

countdown(3)              # 3 2 1 Go!
```

## Common mistakes

- A base case that is wrong or misses some cases (for example checking only `n == 0` when n can become negative).
- Forgetting to `return` the result of the recursive call, so the level above gets `None`.
- The argument does not get smaller, so the calls never stop.

## Check yourself

1. What happens if you change `countdown(n - 1)` in the example to `countdown(n)`?
2. In your own recursive function, what is the base case? How does the problem get smaller in each call?
