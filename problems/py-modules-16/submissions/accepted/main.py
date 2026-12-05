import datetime

days = ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
y, m, d = map(int, input().split("-"))
day = datetime.date(y, m, d)
print(days[day.weekday()])
print(day.timetuple().tm_yday)
