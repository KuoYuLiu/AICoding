w = int(input())
words = input().split()
lines_out = []
current = words[0]
for word in words[1:]:
    if len(current) + 1 + len(word) <= w:
        current += " " + word
    else:
        lines_out.append(current)
        current = word
lines_out.append(current)
for line in lines_out:
    print(" " * ((w - len(line)) // 2) + line)
