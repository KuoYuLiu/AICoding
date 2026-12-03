n, m = map(int, input().split())
g = [input().strip() for _ in range(n)]
for i in range(n):
    line = ""
    for j in range(m):
        if g[i][j] == "*":
            line += "*"
            continue
        count = 0
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                ni, nj = i + di, j + dj
                if (di or dj) and 0 <= ni < n and 0 <= nj < m and g[ni][nj] == "*":
                    count += 1
        line += str(count)
    print(line)
