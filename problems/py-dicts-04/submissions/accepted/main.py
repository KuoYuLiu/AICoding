d = {}
for _ in range(int(input())):
    k, v = input().split()
    d[k] = v
print(len(d))
print(d.get("a", "無"))
