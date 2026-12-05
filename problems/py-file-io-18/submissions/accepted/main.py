n = int(input())
with open("raw.csv", "w", encoding="utf-8") as f:
    for _ in range(n + 1):
        f.write(input() + "\n")
rows = []
with open("raw.csv", encoding="utf-8") as f:
    next(f)
    for line in f:
        name, math_, eng = line.strip().split(",")
        rows.append((name, (int(math_) + int(eng)) / 2))
with open("report.txt", "w", encoding="utf-8") as f:
    for name, avg in rows:
        f.write(f"{name:<8}{avg:>6.1f}\n")
    f.write(f"{'Average':<8}{sum(a for _, a in rows) / len(rows):>6.1f}\n")
with open("report.txt", encoding="utf-8") as f:
    print(f.read().rstrip("\n"))
