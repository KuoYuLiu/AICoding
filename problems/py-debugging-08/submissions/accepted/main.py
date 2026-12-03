nums = list(map(int, input().split()))
if len(nums) < 2:
    print("無")
for i in range(len(nums) - 1):
    print(nums[i + 1] - nums[i])
