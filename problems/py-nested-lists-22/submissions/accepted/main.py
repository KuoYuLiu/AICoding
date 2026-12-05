g = [list(map(int, input().split())) for _ in range(9)]
ok = True
want = list(range(1, 10))
for i in range(9):
    if sorted(g[i]) != want:
        ok = False
    if sorted(g[r][i] for r in range(9)) != want:
        ok = False
for bi in range(0, 9, 3):
    for bj in range(0, 9, 3):
        box = [g[bi + y][bj + x] for y in range(3) for x in range(3)]
        if sorted(box) != want:
            ok = False
print("valid" if ok else "invalid")
