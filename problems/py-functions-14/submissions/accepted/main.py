def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10
        n //= 10
    return total

def digital_root(n):
    while n >= 10:
        n = digit_sum(n)
    return n

n = int(input())
print(*[digital_root(int(x)) for x in input().split()])
