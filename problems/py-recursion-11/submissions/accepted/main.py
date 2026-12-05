memo = {}

def ways(n):
    if n <= 2:
        return n
    if n not in memo:
        memo[n] = ways(n - 1) + ways(n - 2)
    return memo[n]

print(ways(int(input())))
