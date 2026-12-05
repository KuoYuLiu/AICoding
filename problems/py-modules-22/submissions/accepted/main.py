import math
from collections import Counter

def factorize(x):
    f = Counter()
    d = 2
    while d <= math.isqrt(x):
        while x % d == 0:
            f[d] += 1
            x //= d
        d += 1
    if x > 1:
        f[x] += 1
    return f

n = int(input())
for x in map(int, input().split()):
    f = factorize(x)
    if not f:
        print(f"{x} = 1")
        continue
    parts = [str(p) if k == 1 else f"{p}^{k}" for p, k in sorted(f.items())]
    print(f"{x} = " + " * ".join(parts))
