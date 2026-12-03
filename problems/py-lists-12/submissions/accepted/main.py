nums = sorted(set(map(int, input().split())), reverse=True)
print(nums[1] if len(nums) >= 2 else "無")
