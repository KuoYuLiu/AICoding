def money(n):
    return f"NT${n:,}"

for _ in range(int(input())):
    print(money(int(input())))
