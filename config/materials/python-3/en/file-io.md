---
title: Reading and writing files
summary: Open a file with with open(name, mode): "r" reads, "w" overwrites, "a" appends. Read line by line, write with write; leaving with closes the file.
links:
  - title: Python tutorial: Reading and writing files
    url: https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files
  - title: Python tutorial: Methods of file objects
    url: https://docs.python.org/3/tutorial/inputoutput.html#methods-of-file-objects
  - title: Python docs: built-in function open()
    url: https://docs.python.org/3/library/functions.html#open
---
## Key points

- `with open("data.txt", "w", encoding="utf-8") as f:` lets the indented lines read or write with f. The file closes when you leave with.
- Modes: `"r"` read (the default), `"w"` write (**erases** the old content), `"a"` add at the end.
- Writing: `f.write("text\n")`. `write` does not start a new line, so add `\n` yourself.
- Reading: `f.read()` reads everything into one string. `for line in f:` reads line by line. Each line ends with `\n`, so `line.strip()` is often used.
- Finish writing and close the file first. Then open it again to read what you just wrote.

## Example

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("first\n")
    f.write("second\n")
with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip().upper())
```

## Common mistakes

- Opening a file that has data with `"w"`, which erases the old content.
- Forgetting `\n` when writing, so everything is on one line.
- Each line you read still has `\n`, so printing it directly adds an empty line.
- Reading a file that does not exist: `FileNotFoundError`.

## Check yourself

1. Which mode adds a line at the end without deleting the old content?
2. Why do people often write `line.strip()` when reading line by line?
