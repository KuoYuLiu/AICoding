nums = list(map(int, input().split()))
out = []
for t in map(int, input().split()):
    lo, hi = 0, len(nums) - 1
    found = -1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == t:
            found = mid
            break
        if nums[mid] < t:
            lo = mid + 1
        else:
            hi = mid - 1
    out.append(found)
print(*out)
