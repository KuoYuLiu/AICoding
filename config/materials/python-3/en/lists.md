---
title: Lists
summary: A list keeps many values under one name. Get a value by index, add with append, get the length with len, and go through it with for.
links:
  - title: Python tutorial: Lists
    url: https://docs.python.org/3/tutorial/introduction.html#lists
  - title: Python tutorial: More on lists
    url: https://docs.python.org/3/tutorial/datastructures.html#more-on-lists
---
## Key points

- Create one: `nums = [3, 1, 4]`. An empty list is `[]`.
- Indexes and slices work as in strings: `nums[0]`, `nums[-1]`, `nums[1:3]`.
- A list can be changed: `nums[0] = 10`, `nums.append(5)` (add at the end), `nums.pop()` (remove the last one).
- `len(nums)`, `sum(nums)`, `max(nums)` and `min(nums)` are very useful.
- Going through it: `for x in nums:` gives the values. When you need positions, use `for i in range(len(nums)):` or `for i, x in enumerate(nums):`.
- Read several integers on one line: `nums = list(map(int, input().split()))`.

## Example

```python
fruits = ["apple", "banana"]
fruits.append("mango")
fruits[1] = "grape"
for i, name in enumerate(fruits):
    print(i, name)
print(len(fruits))   # 3
```

## Common mistakes

- Index out of range: in a list of length 3, the last one is `[2]`.
- `nums = nums.append(5)` makes nums `None`: `append` changes the list itself and does not return a new one.
- Removing items while going through the list skips some values. Build a new list instead.

## Check yourself

1. What is `[5, 6, 7][-2]`?
2. Which method adds values one by one to an empty list?
