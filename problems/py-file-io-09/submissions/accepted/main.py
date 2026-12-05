n = int(input())
with open("scores.csv", "w", encoding="utf-8") as f:
    f.write("name,score\n")
    for _ in range(n):
        name, score = input().split()
        f.write(f"{name},{score}\n")
with open("scores.csv", encoding="utf-8") as f:
    print(f.read().rstrip("\n"))
