n = int(input())
total = 0
for _ in range(n):
    name, price = input().split()
    price = float(price)
    total += price
    print(f"{name:<10}{price:>8.2f}")
print(f"{'TOTAL':<10}{total:>8.2f}")
