def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

n = int(input())
if n < 0:
    print("n 不可為負")
else:
    print(total(n))
