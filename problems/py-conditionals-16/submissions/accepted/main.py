income = int(input())
if income <= 540000:
    tax = income * 0.05
elif income <= 1210000:
    tax = 540000 * 0.05 + (income - 540000) * 0.12
elif income <= 2420000:
    tax = 540000 * 0.05 + 670000 * 0.12 + (income - 1210000) * 0.20
else:
    tax = 540000 * 0.05 + 670000 * 0.12 + 1210000 * 0.20 + (income - 2420000) * 0.30
print(round(tax))
