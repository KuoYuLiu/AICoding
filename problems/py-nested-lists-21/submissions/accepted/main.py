r, c = map(int, input().split())
g = [input() for _ in range(r)]
dist = [[-1] * c for _ in range(r)]
for i in range(r):
    for j in range(c):
        if g[i][j] == "S":
            start = (i, j)
dist[start[0]][start[1]] = 0
queue = [start]
head = 0
answer = -1
while head < len(queue):
    y, x = queue[head]
    head += 1
    if g[y][x] == "E":
        answer = dist[y][x]
        break
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < r and 0 <= nx < c and g[ny][nx] != "#" and dist[ny][nx] == -1:
            dist[ny][nx] = dist[y][x] + 1
            queue.append((ny, nx))
print(answer)
