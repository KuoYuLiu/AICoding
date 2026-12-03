a = list(map(int, input().split()))
t = int(input())
answer = None
for i in range(len(a)):
    total = 0
    for j in range(i, len(a)):
        total += a[j]
        if total == t:
            answer = (i, j)
            break
        if total > t:
            break
    if answer:
        break
print(*answer if answer else [-1])
