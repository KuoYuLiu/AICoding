import math

class Shape:
    def area(self):
        return 0

    def __lt__(self, other):
        return self.area() < other.area()

    def __str__(self):
        return f"{type(self).__name__}({self.area():.2f})"

class Circle(Shape):
    def __init__(self, r):
        self.r = r

    def area(self):
        return math.pi * self.r ** 2

class Rect(Shape):
    def __init__(self, w, h):
        self.w = w
        self.h = h

    def area(self):
        return self.w * self.h

class Square(Rect):
    def __init__(self, s):
        super().__init__(s, s)

n = int(input())
shapes = []
for _ in range(n):
    parts = input().split()
    nums = list(map(int, parts[1:]))
    shapes.append({"circle": Circle, "rect": Rect, "square": Square}[parts[0]](*nums))
for s in sorted(shapes):
    print(s)
