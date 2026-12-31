---
title: Conditions with if
summary: if / elif / else follows only one path. Indentation shows which lines belong to a branch, and conditions are checked from top to bottom.
links:
  - title: Python tutorial: if statements
    url: https://docs.python.org/3/tutorial/controlflow.html#if-statements
---
## Key points

- Write `if condition:` with a colon. Only the **indented** lines below it (usually 4 spaces) belong to that branch.
- `elif` means "otherwise, if", and `else` means "none of the above". A whole if / elif / else group runs **only one** branch.
- Conditions are checked from top to bottom. The first true one runs and the rest are skipped, so the order matters when you check ranges.
- Separate `if` statements are independent checks. Only `elif` excludes the conditions before it.

## Example

```python
speed = 72
if speed > 100:
    print("too fast")
elif speed >= 60:
    print("normal")
else:
    print("slow")
```

## Common mistakes

- Forgetting the colon or mixing indentation: `SyntaxError` or `IndentationError`.
- Checking ranges in the wrong order: if you check `>= 60` before `>= 90`, a score of 90 is caught by the first condition.
- Writing several `if` statements where you need `elif`. A value that meets several conditions then prints several lines.

## Check yourself

1. In the example above, what is printed if `speed = 100`?
2. What is the difference between two `if` statements in a row and `if` + `elif`?
