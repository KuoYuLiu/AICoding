n, b = map(int, input().split())
if n == 0:
    print(0)
else:
    s = ""
    while n > 0:
        s = str(n % b) + s
        n //= b
    print(s)
