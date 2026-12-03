n = int(input())
total = 0
for _ in range(n):
    start, end = input().split("-")
    sh, sm = map(int, start.split(":"))
    eh, em = map(int, end.split(":"))
    total += (eh * 60 + em) - (sh * 60 + sm)
print(total)
