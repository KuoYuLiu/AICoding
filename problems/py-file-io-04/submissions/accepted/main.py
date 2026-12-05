first = input()
second = input()
with open("log.txt", "w", encoding="utf-8") as f:
    f.write(first + "\n")
with open("log.txt", "a", encoding="utf-8") as f:
    f.write(second + "\n")
with open("log.txt", encoding="utf-8") as f:
    print(f.read().rstrip("\n"))
