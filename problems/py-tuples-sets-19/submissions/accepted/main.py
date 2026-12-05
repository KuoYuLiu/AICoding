q = int(input())
sets = {"A": set(), "B": set()}
for _ in range(q):
    parts = input().split()
    if parts[0] == "add":
        sets[parts[1]].add(int(parts[2]))
    elif parts[0] == "remove":
        sets[parts[1]].discard(int(parts[2]))
    else:
        a, b = sets["A"], sets["B"]
        result = {"and": a & b, "or": a | b, "minus": a - b}[parts[1]]
        print(" ".join(map(str, sorted(result))) if result else "empty")
