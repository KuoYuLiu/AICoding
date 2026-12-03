nums = list(map(int, input().split()))
x = int(input())
if x in nums:
    print(nums.index(x))
else:
    print(-1)
