nums = list(map(int, input().split()))
result = [x for x in nums if x >= 0]
if result:
    print(*result)
else:
    print("空")
