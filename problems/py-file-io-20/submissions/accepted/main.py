n = int(input())
with open("server.log", "w", encoding="utf-8") as f:
    for _ in range(n):
        f.write(input() + "\n")
counts = {"INFO": 0, "WARN": 0, "ERROR": 0}
skipped = 0
with open("server.log", encoding="utf-8") as src, open("errors.log", "w", encoding="utf-8") as err:
    for line in src:
        parts = line.split(maxsplit=2)
        if len(parts) < 3 or parts[1] not in counts:
            skipped += 1
            continue
        counts[parts[1]] += 1
        if parts[1] == "ERROR":
            err.write(line)
for level in ("INFO", "WARN", "ERROR"):
    print(f"{level}: {counts[level]}")
with open("errors.log", encoding="utf-8") as f:
    times = [line.split()[0] for line in f]
if times:
    print(f"first: {times[0]}")
    print(f"last: {times[-1]}")
else:
    print("no errors")
print(f"skipped: {skipped}")
