class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, x):
        self.balance += x

    def withdraw(self, x):
        if x > self.balance:
            return False
        self.balance -= x
        return True

acc = Account(input())
q = int(input())
for _ in range(q):
    op, x = input().split()
    if op == "d":
        acc.deposit(int(x))
    elif not acc.withdraw(int(x)):
        print("餘額不足")
print(acc.owner, acc.balance)
