n = int(input())
total = 0
for _ in range(n):
    parts = input().split()
    name = parts[0]
    s = list(map(int, parts[1:]))
    avg = sum(s) / 3
    total += avg
    print(f"{name:<8}{s[0]:>4}{s[1]:>4}{s[2]:>4}{avg:>7.1f}")
print(f"{'Average':<20}{total / n:>7.1f}")
