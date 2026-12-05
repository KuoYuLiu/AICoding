seen = set()
dup = set()
for x in map(int, input().split()):
    if x in seen:
        dup.add(x)
    seen.add(x)
print(" ".join(map(str, sorted(dup))) if dup else "none")
