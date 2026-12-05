a, b, s = map(int, input().split())
print(f"{'C':>8}{'F':>8}")
c = a
while c <= b:
    f = c * 9 / 5 + 32
    print(f"{c:>8.1f}{f:>8.1f}")
    c += s
