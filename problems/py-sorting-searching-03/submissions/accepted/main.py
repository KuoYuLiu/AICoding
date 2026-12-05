nums = list(map(int, input().split()))
t = int(input())
answer = -1
for i in range(len(nums)):
    if nums[i] == t:
        answer = i
        break
print(answer)
