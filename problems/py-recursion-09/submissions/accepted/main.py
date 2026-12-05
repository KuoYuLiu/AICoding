def list_sum(nums):
    if not nums:
        return 0
    return nums[0] + list_sum(nums[1:])

print(list_sum(list(map(int, input().split()))))
