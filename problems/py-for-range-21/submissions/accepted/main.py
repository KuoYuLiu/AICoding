n = int(input())
for i in range(1, n + 1):
    line = " " * (n - i)
    for j in range(1, i + 1):
        line += str(j)
    for j in range(i - 1, 0, -1):
        line += str(j)
    print(line)
