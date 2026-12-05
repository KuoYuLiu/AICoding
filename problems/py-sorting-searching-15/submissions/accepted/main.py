n = int(input())
count = [0] * 101
for s in map(int, input().split()):
    count[s] += 1
out = []
for s in range(101):
    out += [s] * count[s]
print(*out)
best = 0
for s in range(101):
    if count[s] >= count[best]:
        best = s
print(best)
