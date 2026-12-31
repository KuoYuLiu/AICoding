---
title: Inheritance
summary: A subclass gets the attributes and methods of its parent class. It can override (redefine) a method and call the parent's version with super().
links:
  - title: Python tutorial: Inheritance
    url: https://docs.python.org/3/tutorial/classes.html#inheritance
  - title: Python docs: built-in function super()
    url: https://docs.python.org/3/library/functions.html#super
---
## Key points

- `class Child(Parent):` gives the subclass all the methods of the parent class.
- Defining a method with the same name in the subclass **overrides** it, so the subclass version is used.
- `super().__init__(...)` lets the parent class set the shared attributes first. The subclass then adds its own.
- `isinstance(object, Class)` checks whether an object belongs to a class (or one of its subclasses).
- Inheritance fits an "is a" relationship: an electric car **is a** car.

## Example

```python
class Vehicle:
    def __init__(self, name):
        self.name = name
    def describe(self):
        return self.name + " can move"

class Boat(Vehicle):
    def describe(self):
        return super().describe() + " on water"

print(Boat("Kayak").describe())   # Kayak can move on water
```

## Common mistakes

- The subclass has its own `__init__` but does not call `super().__init__(...)`, so the parent's attributes do not exist.
- Misspelling the method name when overriding, so the parent's version is called.
- Using inheritance for a "has a" relationship (a car "has" wheels). An attribute is usually a better fit.

## Check yourself

1. If Boat does not define describe, what does `Boat("Kayak").describe()` give?
2. When do you need to call `super().__init__()` in the subclass's `__init__`?
