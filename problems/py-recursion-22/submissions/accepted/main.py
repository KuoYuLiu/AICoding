import sys
sys.setrecursionlimit(10000)

r, c = map(int, input().split())
g = [list(input()) for _ in range(r)]
i, j, k = input().split()
i, j = int(i), int(j)
old = g[i][j]

def fill(y, x):
    if y < 0 or y >= r or x < 0 or x >= c or g[y][x] != old:
        return
    g[y][x] = k
    fill(y + 1, x)
    fill(y - 1, x)
    fill(y, x + 1)
    fill(y, x - 1)

if old != k:
    fill(i, j)
for row in g:
    print("".join(row))
