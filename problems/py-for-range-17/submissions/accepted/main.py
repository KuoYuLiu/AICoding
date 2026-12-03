n = int(input())
found = []
for x in range(2, n + 1):
    total = 1
    for d in range(2, int(x ** 0.5) + 1):
        if x % d == 0:
            total += d
            if d != x // d:
                total += x // d
    if total == x:
        found.append(x)
print(*found if found else ["無"])
