n, k = map(int, input().split())
logs = list(map(int, input().split()))
lo, hi = 0, max(logs)
while lo < hi:
    mid = (lo + hi + 1) // 2
    pieces = sum(x // mid for x in logs)
    if pieces >= k:
        lo = mid
    else:
        hi = mid - 1
print(lo)
