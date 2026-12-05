import math

def is_prime(n):
    if n < 2:
        return False
    for d in range(2, math.isqrt(n) + 1):
        if n % d == 0:
            return False
    return True

def digits_sum(n):
    return sum(int(ch) for ch in str(n))

n = int(input())
total = 0
for x in map(int, input().split()):
    if is_prime(x):
        total += digits_sum(x)
print(total)
