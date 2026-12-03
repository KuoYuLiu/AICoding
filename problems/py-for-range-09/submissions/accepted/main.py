start, stop, step = map(int, input().split())
nums = [str(i) for i in range(start, stop, step)]
if nums:
    print(" ".join(nums))
else:
    print("空的")
