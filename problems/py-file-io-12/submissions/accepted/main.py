n = int(input())
with open("all.txt", "w", encoding="utf-8") as f:
    for x in input().split():
        f.write(x + "\n")
with open("all.txt", encoding="utf-8") as src, open("even.txt", "w", encoding="utf-8") as ev, open("odd.txt", "w", encoding="utf-8") as od:
    for line in src:
        if int(line) % 2 == 0:
            ev.write(line)
        else:
            od.write(line)
for name, label in (("even.txt", "even:"), ("odd.txt", "odd:")):
    with open(name, encoding="utf-8") as f:
        nums = f.read().split()
    print(" ".join([label] + nums))
