def search(a, x, lo, hi):
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    if a[mid] == x:
        return mid
    if a[mid] < x:
        return search(a, x, mid + 1, hi)
    return search(a, x, lo, mid - 1)

n = int(input())
a = list(map(int, input().split()))
for _ in range(int(input())):
    print(search(a, int(input()), 0, n - 1))
