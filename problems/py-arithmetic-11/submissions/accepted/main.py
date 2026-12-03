n = int(input())
c50 = n // 50
n %= 50
c10 = n // 10
n %= 10
c5 = n // 5
c1 = n % 5
print(c50, c10, c5, c1)
