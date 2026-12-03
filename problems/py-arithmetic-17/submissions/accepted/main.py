a, b, c = map(int, input().split())
d = (b * b - 4 * a * c) ** 0.5
x1 = (-b - d) / (2 * a)
x2 = (-b + d) / (2 * a)
print(f"{min(x1, x2):.3f}")
print(f"{max(x1, x2):.3f}")
