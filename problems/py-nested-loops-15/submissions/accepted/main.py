n = int(input())
for i in list(range(1, n + 1)) + list(range(n - 1, 0, -1)):
    line = " " * (n - i)
    for _ in range(i):
        line += str(i)
    print(line)
