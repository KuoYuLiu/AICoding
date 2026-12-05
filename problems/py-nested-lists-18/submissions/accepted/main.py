r, c = map(int, input().split())
g = [input() for _ in range(r)]
for i in range(r):
    row = ""
    for j in range(c):
        n = 0
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                if (di or dj) and 0 <= i + di < r and 0 <= j + dj < c and g[i + di][j + dj] == "#":
                    n += 1
        alive = g[i][j] == "#"
        row += "#" if (alive and n in (2, 3)) or (not alive and n == 3) else "."
    print(row)
