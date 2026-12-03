n = int(input())
pts = [tuple(map(int, input().split())) for _ in range(n)]
best = None
for i in range(n):
    for j in range(i + 1, n):
        dx = pts[i][0] - pts[j][0]
        dy = pts[i][1] - pts[j][1]
        d = dx * dx + dy * dy
        if best is None or d < best:
            best = d
print(f"{best ** 0.5:.4f}")
