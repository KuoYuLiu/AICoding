a, b, c, d = map(int, input().split())
p = a * d + c * b
q = b * d
x, y = abs(p), q
while y != 0:
    x, y = y, x % y
g = x if x != 0 else 1
p //= g
q //= g
if q == 1:
    print(p)
else:
    print(f"{p}/{q}")
