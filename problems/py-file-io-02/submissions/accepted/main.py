n = int(input())
with open("lines.txt", "w", encoding="utf-8") as f:
    for _ in range(n):
        f.write(input() + "\n")
with open("lines.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
