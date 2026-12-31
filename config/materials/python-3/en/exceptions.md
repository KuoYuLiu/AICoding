---
title: Handling exceptions
summary: try / except catches errors that may happen while the program runs (such as ValueError or ZeroDivisionError), so it can respond instead of crashing.
links:
  - title: Python tutorial: Handling exceptions
    url: https://docs.python.org/3/tutorial/errors.html#handling-exceptions
  - title: Python tutorial: Raising exceptions
    url: https://docs.python.org/3/tutorial/errors.html#raising-exceptions
  - title: Python docs: built-in exceptions
    url: https://docs.python.org/3/library/exceptions.html
---
## Key points

- Put code that may fail inside `try:`. When an error happens, the matching `except ErrorType:` handles it and the program does not crash.
- Name the error type (`except ValueError:`). A bare `except:` catches everything and hides real mistakes.
- Catch several types: `except (ValueError, ZeroDivisionError):`.
- `else:` runs when there was no error. `finally:` always runs.
- `raise ValueError("explanation")` raises an error yourself.

## Example

```python
text = "12a"
try:
    n = int(text)
    print(100 / n)
except ValueError:
    print("not an integer")
except ZeroDivisionError:
    print("cannot divide by 0")
```

## Common mistakes

- Putting too much code in `try`, so you cannot tell which line failed.
- Naming the wrong error type, so the error is not caught and the program still crashes.
- Doing nothing in except (`pass`), so the error disappears silently.

## Check yourself

1. In the example, what is printed when `text = "0"`?
2. Why is `except ValueError:` better than just `except:`?
