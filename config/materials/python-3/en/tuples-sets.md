---
title: Tuples and sets
summary: A tuple is a group of values that cannot be changed and can be unpacked into variables. A set removes duplicates and supports set operations.
links:
  - title: Python tutorial: Tuples and sequences
    url: https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences
  - title: Python tutorial: Sets
    url: https://docs.python.org/3/tutorial/datastructures.html#sets
---
## Key points

- tuple: `point = (3, 4)` cannot be changed after it is made. Unpack it with `x, y = point`.
- A function can return several values at once as a tuple: `return low, high`.
- set: `s = {1, 2, 3}`. Write an empty set as `set()` (`{}` is an empty dictionary).
- A set has no order and no duplicates: `set([3, 1, 3])` is `{1, 3}`.
- Set operations: `a & b` intersection (in both), `a | b` union (in either), `a - b` difference (only in a). Checking `x in s` is fast.
- To print the values in order, use `sorted(s)`.

## Example

```python
size = (1920, 1080)
w, h = size
print(w * h)
club_a = {"Amy", "Jay", "Ken"}
club_b = {"Jay", "Lily"}
print(sorted(club_a & club_b))   # ['Jay']
print(len(club_a | club_b))      # 4
```

## Common mistakes

- Trying to change a tuple: `size[0] = 1280` gives `TypeError`.
- Printing a set directly, so the order differs from what the problem wants. Use `sorted()` first.
- A tuple with one item needs a comma: `(5,)`.

## Check yourself

1. What is `len(set("hello"))`?
2. Which operator gives the items that are in both sets?
