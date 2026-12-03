p, q = map(int, input().split())
p = p == 1
q = q == 1
print(not (p and q))
print((not p) or (not q))
print(not (p or q))
print((not p) and (not q))
