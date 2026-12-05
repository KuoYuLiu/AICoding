r, c = map(int, input().split())
grid = [list(map(int, input().split())) for _ in range(r)]
total = 0
for i in range(r):
    for j in range(c):
        total += grid[i][j]
print(total)
