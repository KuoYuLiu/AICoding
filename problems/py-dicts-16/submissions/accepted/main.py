n = int(input())
groups = {}
for w in input().split():
    key = "".join(sorted(w))
    groups.setdefault(key, []).append(w)
result = sorted(sorted(g) for g in groups.values())
for g in result:
    print(" ".join(g))
