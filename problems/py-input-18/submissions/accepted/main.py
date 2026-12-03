import sys
total = 0
has_value = False
for line in sys.stdin:
    line = line.strip()
    if line == "":
        if has_value:
            print(total)
        total = 0
        has_value = False
    else:
        total += int(line)
        has_value = True
if has_value:
    print(total)
