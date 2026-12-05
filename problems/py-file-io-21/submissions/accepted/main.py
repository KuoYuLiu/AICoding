n, k = map(int, input().split())
with open("big.txt", "w", encoding="utf-8") as f:
    for _ in range(n):
        f.write(input() + "\n")
parts = 0
out = None
with open("big.txt", encoding="utf-8") as f:
    for i, line in enumerate(f):
        if i % k == 0:
            if out:
                out.close()
            parts += 1
            out = open(f"part{parts}.txt", "w", encoding="utf-8")
        out.write(line)
if out:
    out.close()
print(parts)
for p in range(1, parts + 1):
    with open(f"part{p}.txt", encoding="utf-8") as f:
        rows = f.read().splitlines()
    print(f"part{p}.txt: {len(rows)} {rows[0]}")
