---
title: Sorting and searching
summary: Sort with sorted or sort (key sets what to sort by, reverse turns the order around). Search one by one, or use binary search on sorted data.
links:
  - title: Python docs: Sorting techniques
    url: https://docs.python.org/3/howto/sorting.html
  - title: Python docs: built-in function sorted()
    url: https://docs.python.org/3/library/functions.html#sorted
  - title: Python docs: bisect (binary search)
    url: https://docs.python.org/3/library/bisect.html
---
## Key points

- `sorted(data)` returns a **new sorted list**. `lst.sort()` sorts the list itself and returns `None`.
- `reverse=True` sorts from largest to smallest.
- `key=` sets what to sort by: `sorted(words, key=len)` by length, `key=lambda p: p[1]` by the 2nd value of each item.
- Several rules: `key=lambda p: (-p[1], p[0])` sorts by the 2nd value from large to small, and for ties by the 1st value from small to large.
- Linear search: compare one by one from the start and stop when found. `x in lst` and `lst.index(x)` work this way too.
- Binary search: when the data is **already sorted**, look at the middle each time and cut the range in half.

## Example

```python
cities = [("Taichung", 285), ("Keelung", 36), ("Kaohsiung", 273)]
by_people = sorted(cities, key=lambda c: c[1], reverse=True)
print([name for name, _ in by_people])   # ['Taichung', 'Kaohsiung', 'Keelung']
print(sorted("dcab"))                    # ['a', 'b', 'c', 'd']
```

## Common mistakes

- `lst = lst.sort()` makes lst `None`.
- Sorting numbers stored as strings: `sorted(["10", "9"])` is `['10', '9']` (compared character by character). Convert them to numbers first.
- Updating the ends wrongly in binary search (no +1 or -1 on `mid`) causes an endless loop.

## Check yourself

1. What is `sorted([3, 1, 2], reverse=True)`?
2. Why must the data be sorted before a binary search?
