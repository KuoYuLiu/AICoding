h = int(input())
w = 2 * h - 1
for i in range(1, h + 1):
    print(f"{'*' * (2 * i - 1):^{w}}")
