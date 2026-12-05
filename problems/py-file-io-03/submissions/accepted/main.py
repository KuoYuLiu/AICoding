n = int(input())
with open("data.txt", "w", encoding="utf-8") as f:
    for _ in range(n):
        f.write(input() + "\n")
with open("data.txt", encoding="utf-8") as f:
    print(len(f.readlines()))
