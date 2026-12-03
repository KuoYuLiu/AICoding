n = int(input())
balance = 0
lowest = None
for x in map(int, input().split()):
    balance += x
    print(balance)
    if lowest is None or balance < lowest:
        lowest = balance
print(lowest)
