a, b = map(int, input().split())
n = int(input())
for _ in range(n):
    who, x = input().split()
    x = int(x)
    if who == "A":
        a -= x
        b += x
    else:
        b -= x
        a += x
print(a, b)
