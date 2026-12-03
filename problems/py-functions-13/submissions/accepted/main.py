def distance(x1, y1, x2, y2):
    return ((x1 - x2) ** 2 + (y1 - y2) ** 2) ** 0.5

n = int(input())
pts = [tuple(map(int, input().split())) for _ in range(n)]
total = 0
for i in range(n - 1):
    total += distance(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])
print(f"{total:.3f}")
