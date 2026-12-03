n = int(input())
x1 = x2 = x3 = 0
for _ in range(n):
    v = int(input())
    x1, x2, x3 = x2, x3, v
    print(f"{(x1 + x2 + x3) / 3:.2f}")
