n = int(input())
rows = []
for _ in range(n):
    sid, cls, score = input().split()
    rows.append({"id": int(sid), "class": cls, "score": int(score)})
for field in input().split():
    if field == "score":
        rows.sort(key=lambda r: -r["score"])
    else:
        rows.sort(key=lambda r: r[field])
print(*[r["id"] for r in rows])
