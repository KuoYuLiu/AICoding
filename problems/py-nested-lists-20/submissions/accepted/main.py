n, k = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
best = None
for i in range(n - k + 1):
    for j in range(n - k + 1):
        s = 0
        for y in range(i, i + k):
            for x in range(j, j + k):
                s += a[y][x]
        if best is None or s > best:
            best = s
print(best)
