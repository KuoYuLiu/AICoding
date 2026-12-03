r, c = map(int, input().split())
sums = [0] * c
for _ in range(r):
    row = list(map(int, input().split()))
    for j in range(c):
        sums[j] += row[j]
print(*sums)
