n = int(input())
scores = map(int, input().split())
count = 0
for s in scores:
    if s >= 60:
        count += 1
print(count)
