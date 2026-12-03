n, x = map(int, input().split())
lo, hi = 1, n
guesses = []
while True:
    mid = (lo + hi) // 2
    guesses.append(mid)
    if mid == x:
        break
    if mid > x:
        hi = mid - 1
    else:
        lo = mid + 1
print(*guesses)
