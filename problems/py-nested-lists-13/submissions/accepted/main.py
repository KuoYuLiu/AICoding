n, m = map(int, input().split())
s = [list(map(int, input().split())) for _ in range(n)]
best = 0
for i in range(n):
    avg = sum(s[i]) / m
    print(f"{avg:.1f}")
    if avg > sum(s[best]) / m:
        best = i
print(best + 1)
