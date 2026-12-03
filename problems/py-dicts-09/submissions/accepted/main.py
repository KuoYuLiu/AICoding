groups = {}
for _ in range(int(input())):
    name, g = input().split()
    if g not in groups:
        groups[g] = []
    groups[g].append(name)
for g in sorted(groups):
    print(f"{g}: " + " ".join(groups[g]))
