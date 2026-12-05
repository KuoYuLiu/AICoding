def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max(list(map(int, input().split())))
print(lo, hi)
