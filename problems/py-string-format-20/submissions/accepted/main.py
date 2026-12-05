total, rate, people = input().split()
total = float(total)
rate = int(rate)
people = int(people)
service = total * rate / 100
each = (total + service) / people
print(f"{'Subtotal:':<10}{total:>12,.2f}")
print(f"{'Service:':<10}{service:>12,.2f}")
print(f"{'Each:':<10}{each:>12,.2f}")
up = int(each)
if up < each:
    up += 1
print(f"Round up each to: {up}")
