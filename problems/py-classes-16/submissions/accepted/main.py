class Matrix:
    def __init__(self, rows):
        self.rows = rows
        self.r = len(rows)
        self.c = len(rows[0])

    def __add__(self, other):
        if (self.r, self.c) != (other.r, other.c):
            return None
        return Matrix([[self.rows[i][j] + other.rows[i][j] for j in range(self.c)] for i in range(self.r)])

    def __mul__(self, other):
        if self.c != other.r:
            return None
        return Matrix([[sum(self.rows[i][k] * other.rows[k][j] for k in range(self.c)) for j in range(other.c)] for i in range(self.r)])

    def __str__(self):
        return "\n".join(" ".join(map(str, row)) for row in self.rows)

def read():
    r, c = map(int, input().split())
    return Matrix([list(map(int, input().split())) for _ in range(r)])

a = read()
b = read()
result = a + b if input() == "+" else a * b
print(result if result else "尺寸不合")
