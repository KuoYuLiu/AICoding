nums = list(map(int, input().split()))
avg = sum(nums) / len(nums)
result = [x for x in nums if x > avg]
print(*result if result else ["無"])
