class Item:
    def __init__(self, name, price):
        self.name = name
        self.price = price

class Cart:
    def __init__(self):
        self.items = []

    def add(self, item, qty):
        self.items.append((item, qty))

    def total(self):
        return sum(item.price * qty for item, qty in self.items)

cart = Cart()
n = int(input())
for _ in range(n):
    name, price, qty = input().split()
    cart.add(Item(name, int(price)), int(qty))
for item, qty in cart.items:
    print(f"{item.name} x {qty} = {item.price * qty}")
print("總計", cart.total())
