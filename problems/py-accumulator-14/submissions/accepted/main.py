n = int(input())
scores = list(map(int, input().split()))
total = 0
for s in scores:
    total += s
avg = total / n
count = 0
for s in scores:
    if s > avg:
        count += 1
print(count)
