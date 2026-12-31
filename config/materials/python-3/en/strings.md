---
title: Working with strings
summary: Use an index or a slice to take part of a string, and methods such as split, strip, join, replace and upper. A string itself cannot be changed.
links:
  - title: Python tutorial: Text (strings, indexes and slices)
    url: https://docs.python.org/3/tutorial/introduction.html#text
  - title: Python docs: string methods
    url: https://docs.python.org/3/library/stdtypes.html#string-methods
---
## Key points

- Indexes start at 0: `s[0]` is the first character and `s[-1]` is the last.
- The slice `s[a:b]` takes the characters from index a to b-1. `s[::-1]` reverses the string.
- `len(s)` is the length of the string.
- Common methods (each returns a **new string or value**; the original does not change):
  - `s.strip()` removes spaces at both ends. `s.split()` splits at spaces into a list. `"-".join(list)` joins with -.
  - `s.upper()` and `s.lower()` change case. `s.replace("a", "b")` replaces. `s.count("a")` counts.
- `ch in s` checks whether s contains ch. `ch.isdigit()` and `ch.isalpha()` check the kind of character.

## Example

```python
word = "Programming"
print(word[0], word[-1])      # P g
print(word[3:7])              # gram
print(word.lower().count("m"))  # 2
parts = "2026-12-31".split("-")
print("/".join(parts))        # 2026/12/31
```

## Common mistakes

- Trying to change one character: `s[0] = "A"` gives `TypeError`. Build a new string instead.
- Not storing the result of a method: `s.upper()` does not change s. Write `s = s.upper()`.
- An index out of range gives `IndexError`. The last character is `s[len(s) - 1]`.

## Check yourself

1. What is `"banana"[1:4]`?
2. How do you remove the spaces at both ends of `"  hi  "`?
