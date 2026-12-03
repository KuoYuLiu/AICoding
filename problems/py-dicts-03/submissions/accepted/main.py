price = {"蘋果": 30, "香蕉": 15, "芭樂": 25}
total = 0
for _ in range(int(input())):
    name, qty = input().split()
    total += price[name] * int(qty)
print(total)
