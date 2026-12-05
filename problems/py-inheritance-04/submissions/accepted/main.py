class Shape:
    def area(self):
        return 0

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
for _ in range(n):
    parts = input().split()
    if parts[0] == "rect":
        shape = Rect(int(parts[1]), int(parts[2]))
    else:
        shape = Square(int(parts[1]))
    print(shape.area())
