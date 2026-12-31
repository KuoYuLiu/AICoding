---
title: while loops
summary: while repeats as long as its condition is true. Something inside the loop must make the condition false in the end, or it never stops.
links:
  - title: Python tutorial: First steps towards programming (while loop)
    url: https://docs.python.org/3/tutorial/introduction.html#first-steps-towards-programming
  - title: Python tutorial: break and continue statements
    url: https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements
---
## Key points

- `while condition:` checks the condition before every round. If it is true, one round runs. If not, the loop ends.
- Use it when you do not know how many rounds you need, only when to stop, for example when reading until an end mark.
- Change the variables used in the condition inside the loop. Otherwise the condition stays true and the program never stops (the judge reports a time limit).
- `break` leaves the loop at once. `continue` skips the rest of this round and goes back to the condition.

## Example

```python
battery = 100
while battery > 20:
    battery -= 30
    print("left:", battery)
print("Please charge")
```

## Common mistakes

- Forgetting to update the variable (without `battery -= 30` above, the loop is endless).
- Using `>=` instead of `>` changes the number of rounds by one, so you count once too many or too few.
- Writing `while True:` with no `break` to get out.

## Check yourself

1. How many "left: …" lines does the example print?
2. When is while more natural than for?
