from itertools import combinations

nums = list(map(int, input().split()))
k, t = map(int, input().split())
count = 0
for combo in combinations(nums, k):
    if sum(combo) == t:
        count += 1
print(count)
