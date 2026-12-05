memo = {}

def count(n, m):
    if n == 0:
        return 1
    if n < 0 or m == 0:
        return 0
    key = (n, m)
    if key not in memo:
        memo[key] = count(n - m, m) + count(n, m - 1)
    return memo[key]

n = int(input())
print(count(n, n))
