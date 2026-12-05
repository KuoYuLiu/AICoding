class Rule:
    def apply(self, cart):
        return 0

    def describe(self):
        return "無"

def subtotal(cart):
    return sum(price * qty for price, qty in cart.values())

class PercentOff(Rule):
    def __init__(self, p):
        self.p = p

    def apply(self, cart):
        return subtotal(cart) * self.p // 100

    def describe(self):
        return f"全館 {self.p}% off"

class BuyNGetOne(Rule):
    def __init__(self, item, n):
        self.item = item
        self.n = n

    def apply(self, cart):
        if self.item not in cart:
            return 0
        price, qty = cart[self.item]
        return qty // (self.n + 1) * price

    def describe(self):
        return f"{self.item} 買 {self.n} 送 1"

class Threshold(Rule):
    def __init__(self, limit, minus):
        self.limit = limit
        self.minus = minus

    def apply(self, cart):
        return self.minus if subtotal(cart) >= self.limit else 0

    def describe(self):
        return f"滿 {self.limit} 減 {self.minus}"

cart = {}
n = int(input())
for _ in range(n):
    name, price, qty = input().split()
    old = cart.get(name, (int(price), 0))
    cart[name] = (int(price), old[1] + int(qty))
rules = []
m = int(input())
for _ in range(m):
    parts = input().split()
    if parts[0] == "percent":
        rules.append(PercentOff(int(parts[1])))
    elif parts[0] == "buy":
        rules.append(BuyNGetOne(parts[1], int(parts[2])))
    else:
        rules.append(Threshold(int(parts[1]), int(parts[2])))
total = subtotal(cart)
print(total)
pay = total
for rule in rules:
    off = rule.apply(cart)
    if off:
        print(f"{rule.describe()}: -{off}")
        pay -= off
print(f"應付 {max(pay, 0)}")
