y, m, d = map(int, input().split())
leap = (y % 4 == 0 and y % 100 != 0) or y % 400 == 0
if m in (1, 3, 5, 7, 8, 10, 12):
    days = 31
elif m in (4, 6, 9, 11):
    days = 30
elif m == 2:
    days = 29 if leap else 28
else:
    days = 0
print(1 <= d <= days)
