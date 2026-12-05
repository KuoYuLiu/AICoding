n = int(input())
with open("in.txt", "w", encoding="utf-8") as f:
    for _ in range(n):
        f.write(input() + "\n")
with open("in.txt", encoding="utf-8") as src, open("out.txt", "w", encoding="utf-8") as dst:
    for i, line in enumerate(src, start=1):
        dst.write(f"{i}: {line}")
with open("out.txt", encoding="utf-8") as f:
    print(f.read().rstrip("\n"))
