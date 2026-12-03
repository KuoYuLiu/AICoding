n, m, k = map(int, input().split())
g = [list(input().strip()) for _ in range(n)]
for _ in range(k):
    new = [["."] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            alive = 0
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    if (di or dj) and 0 <= i + di < n and 0 <= j + dj < m and g[i + di][j + dj] == "#":
                        alive += 1
            if g[i][j] == "#" and alive in (2, 3):
                new[i][j] = "#"
            elif g[i][j] == "." and alive == 3:
                new[i][j] = "#"
    g = new
for row in g:
    print("".join(row))
