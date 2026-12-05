def parse_amount(text):
    amount = int(text)
    if amount <= 0:
        raise ValueError("金額錯誤")
    return amount

def withdraw(balance, amount):
    if amount > balance:
        raise ValueError("餘額不足")
    return balance - amount

balance = 0
q = int(input())
for _ in range(q):
    parts = input().split()
    if parts[0] == "show":
        print(balance)
        continue
    if parts[0] not in ("deposit", "withdraw") or len(parts) != 2:
        print("未知指令")
        continue
    try:
        amount = parse_amount(parts[1])
    except ValueError:
        print("金額錯誤")
        continue
    if parts[0] == "deposit":
        balance += amount
    else:
        try:
            balance = withdraw(balance, amount)
        except ValueError as e:
            print(e)
