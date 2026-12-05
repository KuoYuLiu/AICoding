q = int(input())
open("diary.txt", "w", encoding="utf-8").close()
for _ in range(q):
    date, text = input().split(" ", 1)
    with open("diary.txt", "a", encoding="utf-8") as f:
        f.write(f"[{date}] {text}\n")
k = input()
found = False
with open("diary.txt", encoding="utf-8") as f:
    for line in f:
        date, text = line.rstrip("\n").split("] ", 1)
        if k in text:
            print(line.rstrip("\n"))
            found = True
if not found:
    print("沒有找到")
