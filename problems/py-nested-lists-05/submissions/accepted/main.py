r, c = map(int, input().split())
grid = [list(map(int, input().split())) for _ in range(r)]
sums = []
for j in range(c):
    s = 0
    for i in range(r):
        s += grid[i][j]
    sums.append(s)
print(*sums)
