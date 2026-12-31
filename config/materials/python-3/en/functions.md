---
title: Functions with def
summary: def gives a name to a piece of code. It receives data through parameters and hands the result back to the caller with return.
links:
  - title: Python tutorial: Defining functions
    url: https://docs.python.org/3/tutorial/controlflow.html#defining-functions
  - title: Python tutorial: Default argument values
    url: https://docs.python.org/3/tutorial/controlflow.html#default-argument-values
---
## Key points

- Define it with `def name(parameters):`. The indented lines are the body. Nothing runs when you define it, only when you **call** it.
- `return value` hands back the result and ends the function. A function without return gives back `None`.
- `print` shows something on the screen, while `return` gives a value to the caller. They are not the same.
- Variables created in a function exist only inside it (local variables). Pass in the data it needs as parameters.
- A parameter can have a default value: `def greet(name, times=1):`.

## Example

```python
def area(width, height):
    return width * height

room = area(4, 3)
print(room, area(2, 5))   # 12 10
```

## Common mistakes

- Printing the result inside the function with `print`, then using its return value outside: you get `None`.
- Calling with the wrong number of arguments: `TypeError: missing 1 required positional argument`.
- Calling before defining. A function must be defined before it is called.
- Putting `return` inside a loop, so the function ends in the first round.

## Check yourself

1. A function has only `print(x * 2)` and no return. If you store the result of calling it, what is in the variable?
2. Can you use a function's own variables outside the function?
