n = int(input())
total = 0
best = -1
for s in map(int, input().split()):
    total += s
    if s > best:
        best = s
print(f"{total / n:.2f}")
print(best)
