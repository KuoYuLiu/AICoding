import sys
count = 0
longest = 0
for line in sys.stdin:
    line = line.rstrip("\n")
    count += 1
    if len(line) > longest:
        longest = len(line)
print(count, longest)
