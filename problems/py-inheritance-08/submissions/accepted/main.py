class Account:
    def __init__(self):
        self.balance = 0

    def deposit(self, x):
        self.balance += x

    def withdraw(self, x):
        if x > self.balance:
            return False
        self.balance -= x
        return True

class SavingAccount(Account):
    FEE = 10

    def withdraw(self, x):
        return super().withdraw(x + self.FEE)

    def add_interest(self, rate):
        self.balance = int(self.balance * (1 + rate / 100))

acc = SavingAccount() if input() == "saving" else Account()
q = int(input())
for _ in range(q):
    op, x = input().split()
    x = int(x)
    if op == "d":
        acc.deposit(x)
    elif op == "w":
        if not acc.withdraw(x):
            print("失敗")
    else:
        acc.add_interest(x)
print(acc.balance)
