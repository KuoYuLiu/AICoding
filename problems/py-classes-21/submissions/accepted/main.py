class Product:
    def __init__(self, code, name, price):
        self.code = code
        self.name = name
        self.price = price
        self.stock = 0

class Inventory:
    def __init__(self):
        self.products = {}
        self.revenue = 0

    def get(self, code):
        product = self.products.get(code)
        if product is None:
            print("查無商品")
        return product

    def new(self, code, name, price):
        if code in self.products:
            print("代碼重複")
        else:
            self.products[code] = Product(code, name, price)

    def stock_in(self, code, qty):
        p = self.get(code)
        if p:
            p.stock += qty

    def sell(self, code, qty):
        p = self.get(code)
        if not p:
            return
        if p.stock < qty:
            print("庫存不足")
            return
        p.stock -= qty
        self.revenue += p.price * qty

    def low(self, k):
        found = [p for code, p in sorted(self.products.items()) if p.stock < k]
        if not found:
            print("無")
        for p in found:
            print(p.code, p.name, p.stock)

    def report(self):
        print(f"營收 {self.revenue}")
        print(f"庫存總值 {sum(p.price * p.stock for p in self.products.values())}")

inv = Inventory()
q = int(input())
for _ in range(q):
    parts = input().split()
    if parts[0] == "new":
        inv.new(parts[1], parts[2], int(parts[3]))
    elif parts[0] == "in":
        inv.stock_in(parts[1], int(parts[2]))
    elif parts[0] == "sell":
        inv.sell(parts[1], int(parts[2]))
    elif parts[0] == "low":
        inv.low(int(parts[1]))
    else:
        inv.report()
