---
title: Classes and objects
summary: class defines your own type. __init__ sets the attributes when an object is made, and self, the first parameter of a method, is the object itself.
links:
  - title: Python tutorial: A first look at classes
    url: https://docs.python.org/3/tutorial/classes.html#a-first-look-at-classes
  - title: Python tutorial: Class and instance variables
    url: https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables
---
## Key points

- A class is a design, and an object (instance) is something made from it: `c = Counter()`.
- `__init__(self, ...)` runs automatically when an object is made. Store data with `self.attribute = value`.
- A method is a function inside a class, and its first parameter is always `self`. Call it with `object.method()`; self is filled in for you.
- Each object has its own attributes, separate from other objects.
- Define `__str__` to decide what `print(object)` shows.

## Example

```python
class Lamp:
    def __init__(self, room):
        self.room = room
        self.on = False

    def toggle(self):
        self.on = not self.on

desk = Lamp("study")
desk.toggle()
print(desk.room, desk.on)   # study True
```

## Common mistakes

- Leaving out the `self` parameter in a method, which gives `TypeError` when you call it.
- Writing `on = True` in a method instead of `self.on = True`, which changes only a local variable.
- Misspelling `__init__` (one underscore missing), so the attributes are not set.

## Check yourself

1. If you make two Lamps and call toggle on one of them, does the other one's on change?
2. What does `self` stand for?
