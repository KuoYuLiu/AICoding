n, t = map(int, input().split())
nums = list(map(int, input().split()))
seen = {}
answer = None
for i, x in enumerate(nums):
    if t - x in seen:
        answer = (seen[t - x], i)
        break
    if x not in seen:
        seen[x] = i
print(*answer if answer else [-1])
