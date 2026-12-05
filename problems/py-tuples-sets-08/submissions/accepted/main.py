n = int(input())
points = []
for _ in range(n):
    x, y = map(int, input().split())
    points.append((x, y))
best = points[0]
for p in points:
    if p[0] ** 2 + p[1] ** 2 > best[0] ** 2 + best[1] ** 2:
        best = p
print(best[0], best[1])
