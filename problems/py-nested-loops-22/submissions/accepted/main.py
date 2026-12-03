n, m, k = map(int, input().split())
a = [list(map(int, input().split())) for _ in range(n)]
s = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(n):
    for j in range(m):
        s[i + 1][j + 1] = a[i][j] + s[i][j + 1] + s[i + 1][j] - s[i][j]
best = None
for i in range(k, n + 1):
    for j in range(k, m + 1):
        total = s[i][j] - s[i - k][j] - s[i][j - k] + s[i - k][j - k]
        if best is None or total > best:
            best = total
print(best)
