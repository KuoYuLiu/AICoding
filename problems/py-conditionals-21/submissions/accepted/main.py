m, d = map(int, input().split())
days_in_month = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
day_of_year = sum(days_in_month[:m - 1]) + d
weekday = (day_of_year - 1 + 3) % 7  # 0 是星期一
if (m, d) in [(1, 1), (2, 28), (10, 10)]:
    print("國定假日")
elif weekday >= 5:
    print("週末")
else:
    print("上班日")
