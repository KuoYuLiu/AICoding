nums = list(map(int, input().split()))
if len(nums) == 0:
    print("沒有資料")
else:
    print(f"{sum(nums) / len(nums):.2f}")
