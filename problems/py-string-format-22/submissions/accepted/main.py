n = int(input())
items = []
for _ in range(n):
    name, v = input().split()
    items.append((name, int(v)))
nw = max(len(name) for name, v in items)
vw = max(len(str(v)) for name, v in items)
for name, v in items:
    bar = "#" * min(v, 30)
    print(f"{name:<{nw}} | {bar} {v:>{vw}}")
