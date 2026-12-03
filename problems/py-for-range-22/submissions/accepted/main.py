n = int(input())
nums = list(map(int, input().split()))
best = nums[0]
current = 0
for x in nums:
    current = max(current + x, x)
    best = max(best, current)
print(best)
