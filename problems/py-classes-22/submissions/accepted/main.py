class Vector:
    def __init__(self, values):
        self.v = list(values)

    def _check(self, other):
        if len(self) != len(other):
            raise ValueError("維度不同")

    def __add__(self, other):
        self._check(other)
        return Vector(a + b for a, b in zip(self.v, other.v))

    def __sub__(self, other):
        self._check(other)
        return Vector(a - b for a, b in zip(self.v, other.v))

    def dot(self, other):
        self._check(other)
        return sum(a * b for a, b in zip(self.v, other.v))

    def __mul__(self, k):
        return Vector(a * k for a in self.v)

    def __len__(self):
        return len(self.v)

    def __eq__(self, other):
        return self.v == other.v

    def __str__(self):
        return "<" + ", ".join(map(str, self.v)) + ">"

def parse(text):
    return Vector(int(x) for x in text.split(","))

q = int(input())
for _ in range(q):
    left, op, right = input().split()
    u = parse(left)
    try:
        if op == "*":
            print(u * int(right))
        elif op == "+":
            print(u + parse(right))
        elif op == "-":
            print(u - parse(right))
        elif op == "dot":
            print(u.dot(parse(right)))
        else:
            print(u == parse(right))
    except ValueError as e:
        print(e)
