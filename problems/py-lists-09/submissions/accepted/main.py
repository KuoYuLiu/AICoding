nums = list(map(int, input().split()))
x = int(input())
result = []
for v in nums:
    if v != x:
        result.append(v)
print(*result if result else ["空"])
