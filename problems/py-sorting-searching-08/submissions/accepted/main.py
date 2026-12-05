nums = list(map(int, input().split()))
t = int(input())
print(min(nums, key=lambda x: (abs(x - t), x)))
