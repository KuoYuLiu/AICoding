r, c = map(int, input().split())
grid = []
for _ in range(r):
    grid.append(list(map(int, input().split())))
i, j = map(int, input().split())
print(grid[i][j])
