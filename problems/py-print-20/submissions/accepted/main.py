n = int(input())
print(f"{'Name':<8}{'Chi':>6}{'Eng':>6}{'Math':>6}{'Avg':>6}")
for _ in range(n):
    name, a, b, c = input().split()
    a, b, c = int(a), int(b), int(c)
    avg = (a + b + c) / 3
    print(f"{name:<8}{a:>6}{b:>6}{c:>6}{avg:>6.1f}")
