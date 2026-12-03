a, b = map(int, input().split())
best_n, best_steps = a, -1
for n in range(a, b + 1):
    x = n
    steps = 0
    while x != 1:
        if x % 2 == 0:
            x //= 2
        else:
            x = x * 3 + 1
        steps += 1
    if steps > best_steps:
        best_n, best_steps = n, steps
print(best_n, best_steps)
