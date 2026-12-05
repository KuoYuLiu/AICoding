r, c = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(r)]
best, bi, bj = g[0][0], 0, 0
for i in range(r):
    for j in range(c):
        if g[i][j] > best:
            best, bi, bj = g[i][j], i, j
print(best, bi, bj)
