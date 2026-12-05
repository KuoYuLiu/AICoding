r, c = map(int, input().split())
g = [list(input()) for _ in range(r)]
count = 0
for i in range(r):
    for j in range(c):
        if g[i][j] != "#":
            continue
        count += 1
        stack = [(i, j)]
        g[i][j] = "."
        while stack:
            y, x = stack.pop()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < r and 0 <= nx < c and g[ny][nx] == "#":
                    g[ny][nx] = "."
                    stack.append((ny, nx))
print(count)
