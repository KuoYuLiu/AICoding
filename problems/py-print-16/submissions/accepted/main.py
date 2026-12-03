total = 0
for _ in range(3):
    name, price, qty = input().split()
    price = int(price)
    qty = int(qty)
    sub = price * qty
    total += sub
    print(f"{name:<6}{price:>5} x{qty:>3} = {sub:>6}")
print(f"總計：{total}")
