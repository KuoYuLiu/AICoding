count = 0
total = 0
while total <= 100:
    x = int(input())
    if x == 0:
        break
    count += 1
    total += x
print(count, total)
