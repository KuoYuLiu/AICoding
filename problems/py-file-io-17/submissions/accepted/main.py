def entries():
    with open("ledger.txt", encoding="utf-8") as f:
        for line in f:
            date, amount, note = line.rstrip("\n").split(",", 2)
            yield date, int(amount)

open("ledger.txt", "w", encoding="utf-8").close()
q = int(input())
for _ in range(q):
    parts = input().split(" ", 3)
    if parts[0] == "add":
        with open("ledger.txt", "a", encoding="utf-8") as f:
            f.write(f"{parts[1]},{parts[2]},{parts[3]}\n")
    elif parts[0] == "sum":
        print(sum(amount for date, amount in entries()))
    else:
        print(sum(amount for date, amount in entries() if date[:2] == parts[1]))
