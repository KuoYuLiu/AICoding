class NegativeError(Exception):
    pass

def sqrt_int(n):
    if n < 0:
        raise NegativeError()
    x = 0
    while (x + 1) * (x + 1) <= n:
        x += 1
    return x

n = int(input())
for v in map(int, input().split()):
    try:
        print(sqrt_int(v))
    except NegativeError:
        print("負數沒有平方根")
