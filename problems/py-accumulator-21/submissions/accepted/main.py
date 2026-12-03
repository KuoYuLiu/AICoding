n = int(input())
prices = list(map(int, input().split()))
lowest = prices[0]
best = 0
for p in prices[1:]:
    if p - lowest > best:
        best = p - lowest
    if p < lowest:
        lowest = p
print(best)
