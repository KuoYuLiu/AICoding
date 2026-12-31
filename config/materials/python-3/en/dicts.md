---
title: Dictionaries
summary: A dict looks up a value by its key. You can add, change and check keys, and go through keys and values with items(). It is often used for counting.
links:
  - title: Python tutorial: Dictionaries
    url: https://docs.python.org/3/tutorial/datastructures.html#dictionaries
  - title: Python tutorial: Looping techniques
    url: https://docs.python.org/3/tutorial/datastructures.html#looping-techniques
  - title: Python docs: mapping type dict
    url: https://docs.python.org/3/library/stdtypes.html#typesmapping
---
## Key points

- Create one: `stock = {"pen": 12, "ruler": 5}`. An empty dictionary is `{}`.
- Look up `stock["pen"]`. Add or change `stock["eraser"] = 8`.
- If the key does not exist, `stock["glue"]` gives `KeyError`. Check first with `"glue" in stock`, or use `stock.get("glue", 0)`.
- Going through it: `for key in d:` gives the keys. `for key, value in d.items():` gives keys and values together.
- Counting: `counts[x] = counts.get(x, 0) + 1`.
- A dictionary remembers the order in which keys were added. Use `sorted(d)` to go in key order.

## Example

```python
votes = ["cat", "dog", "cat", "rabbit", "cat"]
counts = {}
for v in votes:
    counts[v] = counts.get(v, 0) + 1
for animal, n in counts.items():
    print(animal, n)      # cat 3 / dog 1 / rabbit 1
```

## Common mistakes

- Looking up a key that does not exist: `KeyError`.
- Trying to find a key from a value. A dictionary only looks up by key, so you must go through it yourself.
- A list cannot be a key (`TypeError: unhashable type`). Use a tuple instead.

## Check yourself

1. What does `{"a": 1}.get("b", 0)` give?
2. Which method gives both the key and the value when you go through a dictionary?
