import sys
db = {}
for line in sys.stdin:
    parts = line.split()
    if not parts:
        continue
    cmd = parts[0]
    if cmd == "SET":
        db[parts[1]] = parts[2]
    elif cmd == "GET":
        print(db.get(parts[1], "NULL"))
    elif cmd == "DEL":
        db.pop(parts[1], None)
    elif cmd == "COUNT":
        print(sum(1 for v in db.values() if v == parts[1]))
