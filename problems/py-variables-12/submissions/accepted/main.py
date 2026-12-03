d = int(input())
base = 85
extra = d - 1250
steps = (extra + 199) // 200
fare = base + steps * 5
print(fare)
