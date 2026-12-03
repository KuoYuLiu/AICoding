n = int(input())
prices = list(map(int, input().split()))
best = 0
run = 0
for i in range(1, n):
    if prices[i] > prices[i - 1]:
        run += 1
        if run > best:
            best = run
    else:
        run = 0
print(best)
