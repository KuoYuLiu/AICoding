from fractions import Fraction

a, b = input().split()
x, y = Fraction(a), Fraction(b)
print(x + y)
print(x - y)
print(x * y)
