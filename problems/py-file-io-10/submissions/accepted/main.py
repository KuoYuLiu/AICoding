n = int(input())
with open("scores.csv", "w", encoding="utf-8") as f:
    for _ in range(n + 1):
        f.write(input() + "\n")
best_name, best = None, -1
with open("scores.csv", encoding="utf-8") as f:
    next(f)
    for line in f:
        name, score = line.strip().split(",")
        if int(score) > best:
            best_name, best = name, int(score)
print(best_name, best)
