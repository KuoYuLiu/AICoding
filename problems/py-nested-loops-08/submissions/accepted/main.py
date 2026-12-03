n = int(input())
for i in range(1, n + 1):
    line = ""
    for j in range(1, n + 1):
        line += f"{i + j:>3}"
    print(line)
