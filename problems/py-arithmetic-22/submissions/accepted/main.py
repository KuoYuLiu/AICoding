n = int(input())
digits = 0
total = 0
rev = 0
while n > 0:
    d = n % 10
    digits += 1
    total += d
    rev = rev * 10 + d
    n //= 10
print(digits)
print(total)
print(rev)
