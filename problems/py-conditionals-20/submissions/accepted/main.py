m = int(input())
if m <= 30:
    fee = 0
elif m <= 60:
    fee = 40
else:
    halves = (m - 60 + 29) // 30
    fee = 40 + halves * 20
if fee > 300:
    fee = 300
print(fee)
