n = int(input())
rows = []
for _ in range(n):
    name, score = input().split()
    rows.append((-int(score), name))
rows.sort()
for neg, name in rows:
    print(name, -neg)
