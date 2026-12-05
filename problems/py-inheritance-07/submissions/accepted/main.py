class Item:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def __str__(self):
        return f"{self.name} ${self.price}"

class SaleItem(Item):
    def __init__(self, name, price, off):
        super().__init__(name, round(price * off / 100))

    def __str__(self):
        return super().__str__() + " (特價)"

n = int(input())
for _ in range(n):
    parts = input().split()
    if len(parts) == 2:
        item = Item(parts[0], int(parts[1]))
    else:
        item = SaleItem(parts[0], int(parts[1]), int(parts[2]))
    print(item)
