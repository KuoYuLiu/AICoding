stock = {}
for _ in range(int(input())):
    op, name, qty = input().split()
    qty = int(qty)
    if op == "in":
        stock[name] = stock.get(name, 0) + qty
    else:
        stock[name] -= qty
items = [(k, v) for k, v in sorted(stock.items()) if v > 0]
if items:
    for k, v in items:
        print(k, v)
else:
    print("空")
