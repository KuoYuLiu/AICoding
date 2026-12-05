from decimal import Decimal, ROUND_HALF_UP

n = int(input())
total = Decimal(0)
credits = 0
for _ in range(n):
    c, s = input().split()
    total += int(c) * Decimal(s)
    credits += int(c)
avg = total / credits
print(avg.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
