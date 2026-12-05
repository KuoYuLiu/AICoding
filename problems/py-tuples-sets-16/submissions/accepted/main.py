m = int(input())
friends = {}
for _ in range(m):
    a, b = input().split()
    friends.setdefault(a, set()).add(b)
    friends.setdefault(b, set()).add(a)
p = input()
mine = friends.get(p, set())
result = set()
for f in mine:
    result |= friends[f]
result -= mine
result.discard(p)
print(" ".join(sorted(result)) if result else "none")
