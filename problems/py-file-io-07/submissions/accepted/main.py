n = int(input())
with open("article.txt", "w", encoding="utf-8") as f:
    for _ in range(n):
        f.write(input() + "\n")
line_count = word_count = char_count = 0
with open("article.txt", encoding="utf-8") as f:
    for line in f:
        line = line.rstrip("\n")
        line_count += 1
        word_count += len(line.split())
        char_count += len(line)
print(line_count, word_count, char_count)
