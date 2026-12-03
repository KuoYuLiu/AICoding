amount, area = input().split()
amount = int(amount)
if amount >= 1000:
    fee = 0
elif area == "本島":
    fee = 60
else:
    fee = 120
print(amount + fee)
