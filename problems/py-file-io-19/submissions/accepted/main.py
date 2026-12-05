def load():
    rows = {}
    with open("db.txt", encoding="utf-8") as f:
        for line in f:
            sid, name = line.rstrip("\n").split(",", 1)
            rows[int(sid)] = name
    return rows

def save(rows):
    with open("db.txt", "w", encoding="utf-8") as f:
        for sid, name in rows.items():
            f.write(f"{sid},{name}\n")

open("db.txt", "w", encoding="utf-8").close()
q = int(input())
for _ in range(q):
    parts = input().split()
    rows = load()
    if parts[0] == "insert":
        sid = int(parts[1])
        if sid in rows:
            print("重複")
        else:
            with open("db.txt", "a", encoding="utf-8") as f:
                f.write(f"{sid},{parts[2]}\n")
    elif parts[0] == "delete":
        sid = int(parts[1])
        if sid in rows:
            del rows[sid]
            save(rows)
        else:
            print("不存在")
    elif parts[0] == "find":
        print(rows.get(int(parts[1]), "不存在"))
    else:
        if not rows:
            print("空")
        for sid in sorted(rows):
            print(sid, rows[sid])
