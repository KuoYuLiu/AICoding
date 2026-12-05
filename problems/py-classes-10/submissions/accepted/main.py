import math

class Fraction:
    def __init__(self, num, den):
        if den < 0:
            num, den = -num, -den
        g = math.gcd(num, den)
        self.num = num // g
        self.den = den // g

    def add(self, other):
        return Fraction(self.num * other.den + other.num * self.den, self.den * other.den)

    def __str__(self):
        return str(self.num) if self.den == 1 else f"{self.num}/{self.den}"

n = int(input())
total = Fraction(0, 1)
for _ in range(n):
    a, b = map(int, input().split())
    total = total.add(Fraction(a, b))
print(total)
