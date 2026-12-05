r, c = map(int, input().split())
g = [input() for _ in range(r)]
for i in range(r):
    out = ""
    for j in range(c):
        if g[i][j] == "*":
            out += "*"
            continue
        n = 0
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                y, x = i + di, j + dj
                if 0 <= y < r and 0 <= x < c and g[y][x] == "*":
                    n += 1
        out += str(n)
    print(out)
