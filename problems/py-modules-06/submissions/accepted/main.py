import statistics as st

nums = list(map(int, input().split()))
print(f"{st.mean(nums):.2f}")
print(st.median(nums))
print(st.mode(nums))
