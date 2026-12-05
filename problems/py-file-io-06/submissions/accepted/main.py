n = int(input())
with open("nums.txt", "w", encoding="utf-8") as f:
    for x in input().split():
        f.write(x + "\n")
total = 0
count = 0
with open("nums.txt", encoding="utf-8") as f:
    for line in f:
        total += int(line)
        count += 1
print(total, f"{total / count:.2f}")
