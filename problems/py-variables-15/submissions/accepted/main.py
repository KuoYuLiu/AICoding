x1, y1 = map(int, input().split())
x2, y2 = map(int, input().split())
dx = x1 - x2
dy = y1 - y2
dist = (dx * dx + dy * dy) ** 0.5
print(f"{dist:.3f}")
