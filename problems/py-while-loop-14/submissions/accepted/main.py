n = int(input())
factors = []
d = 2
while d * d <= n:
    while n % d == 0:
        factors.append(str(d))
        n //= d
    d += 1
if n > 1:
    factors.append(str(n))
print(" x ".join(factors))
