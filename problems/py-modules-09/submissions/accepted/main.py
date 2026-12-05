from math import comb, perm

n, k = map(int, input().split())
print(comb(n, k), perm(n, k))
