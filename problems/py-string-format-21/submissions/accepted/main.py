d, n = map(int, input().split())
print("".join(f"{w:>3}" for w in ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]))
row = "   " * d
col = d
for day in range(1, n + 1):
    row += f"{day:>3}"
    col += 1
    if col == 7:
        print(row)
        row = ""
        col = 0
if row:
    print(row)
