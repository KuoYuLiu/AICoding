n, k = map(int, input().split())
nums = list(map(int, input().split()))
window = 0
for i in range(k):
    window += nums[i]
result = [f"{window / k:.2f}"]
for i in range(k, n):
    window += nums[i] - nums[i - k]
    result.append(f"{window / k:.2f}")
print(" ".join(result))
