nums = sorted(set(map(int, input().split())))
k = int(input())
print(nums[k - 1] if k <= len(nums) else "none")
