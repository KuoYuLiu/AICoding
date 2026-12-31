---
title: Modules and import
summary: import lets you use ready-made features of the standard library, such as math. After import math write math.sqrt; after from math import sqrt just write sqrt.
links:
  - title: Python tutorial: Modules
    url: https://docs.python.org/3/tutorial/modules.html
  - title: Python docs: math functions
    url: https://docs.python.org/3/library/math.html
  - title: Python docs: overview of the standard library
    url: https://docs.python.org/3/library/index.html
---
## Key points

- After `import math`, use `math.name`: `math.sqrt(16)`, `math.pi`, `math.ceil(2.1)`.
- After `from math import sqrt, pi`, you can write `sqrt(16)` directly.
- `import` usually goes at the top of the file.
- Common standard modules: `math` (maths), `random` (random numbers), `statistics` (mean, median), `collections` (counting with `Counter`).
- The judge has only the standard library. You cannot use packages that need to be installed.

## Example

```python
import math
from statistics import mean

print(math.ceil(7 / 2))      # 4 (rounds up)
print(math.gcd(12, 18))      # 6 (greatest common divisor)
print(mean([2, 4, 9]))       # 5
```

## Common mistakes

- Writing `sqrt(9)` after `import math`: `NameError`.
- Naming your file `math.py` or `random.py`, which hides the standard module.
- `math.sqrt` returns a float: `math.sqrt(16)` is `4.0`. Convert it when you need an integer.

## Check yourself

1. After `from math import floor`, how do you call floor?
2. What is the difference between `math.ceil` and `math.floor`?
