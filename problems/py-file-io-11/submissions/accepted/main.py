import csv

n = int(input())
with open("order.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    for _ in range(n):
        writer.writerow(input().split("|"))
total = 0
with open("order.csv", newline="", encoding="utf-8") as f:
    for name, qty, price in csv.reader(f):
        sub = int(qty) * int(price)
        total += sub
        print(f"{name}: {sub}")
print(f"總計: {total}")
