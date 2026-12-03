import sys
value = 0
for line in sys.stdin:
    parts = line.split()
    if not parts:
        continue
    if parts[0] == "add":
        value += int(parts[1])
    elif parts[0] == "sub":
        value -= int(parts[1])
    elif parts[0] == "show":
        print(value)
