class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def move(self, dx, dy):
        self.x += dx
        self.y += dy

    def __str__(self):
        return f"({self.x}, {self.y})"

x, y = map(int, input().split())
p = Point(x, y)
n = int(input())
for _ in range(n):
    dx, dy = map(int, input().split())
    p.move(dx, dy)
    print(p)
