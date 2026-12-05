r, c, i, j = map(int, input().split())
grid = [[0] * c for _ in range(r)]
grid[i][j] = 1
for row in grid:
    print(*row)
