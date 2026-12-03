def can(i, remain):
    if remain == 0:
        return True
    if i == len(nums) or remain < 0:
        return False
    return can(i + 1, remain - nums[i]) or can(i + 1, remain)

n, t = map(int, input().split())
nums = list(map(int, input().split()))
print("Yes" if can(0, t) else "No")
