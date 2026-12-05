def search(nums, t, lo, hi):
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    if nums[mid] == t:
        return mid
    if nums[mid] < t:
        return search(nums, t, mid + 1, hi)
    return search(nums, t, lo, mid - 1)

nums = list(map(int, input().split()))
t = int(input())
print(search(nums, t, 0, len(nums) - 1))
