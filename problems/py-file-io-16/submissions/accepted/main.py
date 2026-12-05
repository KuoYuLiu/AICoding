def write_names(path, names):
    with open(path, "w", encoding="utf-8") as f:
        for name in names:
            f.write(name + "\n")

write_names("a.txt", input().split())
write_names("b.txt", input().split())
with open("a.txt", encoding="utf-8") as fa, open("b.txt", encoding="utf-8") as fb:
    a = [line.strip() for line in fa]
    b = [line.strip() for line in fb]
i = j = 0
merged = []
while i < len(a) or j < len(b):
    if j >= len(b) or (i < len(a) and a[i] <= b[j]):
        name = a[i]
        i += 1
    else:
        name = b[j]
        j += 1
    if not merged or merged[-1] != name:
        merged.append(name)
write_names("merged.txt", merged)
with open("merged.txt", encoding="utf-8") as f:
    print(f.read().rstrip("\n"))
