n = int(input())
courses = [set(input().split()) for _ in range(n)]
common = set(courses[0])
for c in courses[1:]:
    common &= c
count = {}
for c in courses:
    for name in c:
        count[name] = count.get(name, 0) + 1
only = {name for name, k in count.items() if k == 1}
print(" ".join(sorted(common)) if common else "none")
print(" ".join(sorted(only)) if only else "none")
