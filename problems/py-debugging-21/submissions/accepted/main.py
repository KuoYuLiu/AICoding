def lower_bound(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo

n = int(input())
a = list(map(int, input().split()))
for _ in range(int(input())):
    print(lower_bound(a, int(input())))
