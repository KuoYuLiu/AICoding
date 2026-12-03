n = int(input())
nums = list(map(int, input().split()))
total = 0
for i in range(n):
    if i % 2 == 0:
        total += nums[i]
    else:
        total -= nums[i]
print(total)
