n = int(input())
steps = []
while n >= 10:
    total = 0
    while n > 0:
        total += n % 10
        n //= 10
    n = total
    steps.append(n)
if steps:
    print(*steps)
else:
    print(n)
