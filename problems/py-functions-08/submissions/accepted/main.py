def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max(list(map(int, input().split())))
print(f"最小 {lo} 最大 {hi}")
