n = int(input())
total = 0
for _ in range(n):
    item, amount = input().split()
    amount = float(amount)
    total += amount
    print(f"{item:<12}{amount:>10,.2f}")
print("-" * 22)
print(f"{'Total':<12}{total:>10,.2f}")
