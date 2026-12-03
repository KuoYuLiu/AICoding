n = int(input())
for i in range(n):
    line = ""
    for j in range(n):
        if (i + j) % 2 == 0:
            line += "#"
        else:
            line += "."
    print(line)
