n = int(input())
with open("src.txt", "w", encoding="utf-8") as f:
    for _ in range(n):
        f.write(input() + "\n")
mode = input()
with open("src.txt", encoding="utf-8") as src, open("dst.txt", "w", encoding="utf-8") as dst:
    for line in src:
        dst.write(line.upper() if mode == "upper" else line.lower())
with open("dst.txt", encoding="utf-8") as f:
    print(f.read().rstrip("\n"))
