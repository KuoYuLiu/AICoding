n = int(input())
found = []
for x in range(1, n + 1):
    total = 0
    for d in range(1, x + 1):
        if x % d == 0:
            total += d
    if total == n:
        found.append(x)
if found:
    print(*found)
else:
    print("無")
