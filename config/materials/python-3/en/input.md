---
title: Reading input with input
summary: input() reads one whole line and returns a string. Convert it before using it as a number, and use split() when a line has several values.
links:
  - title: Python docs: built-in function input()
    url: https://docs.python.org/3/library/functions.html#input
  - title: Python docs: string method str.split()
    url: https://docs.python.org/3/library/stdtypes.html#str.split
---
## Key points

- Each call to `input()` reads **one line**. The result is always a **string**, even if the user typed a number.
- The judge sends the test data line by line. If the problem says "the first line… the second line…", call `input()` that many times.
- When solving problems, do not put a prompt inside `input()`, such as `input("Enter a number: ")`. The prompt is printed too, so your output has extra text.
- When a line has several values separated by spaces, use `input().split()` to get a list of strings.

## Example

```python
city = input()                 # reads one line, such as Taipei
words = input().split()        # "red green blue" becomes ['red', 'green', 'blue']
print(city, len(words))
```

## Common mistakes

- Adding the results of `input()` directly: `"3" + "4"` gives `"34"`, not 7.
- Calling `input()` twice when both numbers are on one line. The second call reads the next line, or fails with `EOFError` if there is no more data.
- The input may have extra spaces at the start or end. Remove them with `strip()`.

## Check yourself

1. If the input is `12`, what does `input() * 2` give? Why?
2. If the line is `3 5`, how do you get two separate values?
