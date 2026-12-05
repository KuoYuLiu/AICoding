total = 0
bad = 0
for item in input().split():
    try:
        total += int(item)
    except ValueError:
        bad += 1
print(total, bad)
