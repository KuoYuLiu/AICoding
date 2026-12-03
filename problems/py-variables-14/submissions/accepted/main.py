w = int(input())
a = int(input())
b = int(input())
weekday = w * a
weekend = w * 1.5 * b
total = weekday + weekend
print(weekday)
print(f"{weekend:.1f}")
print(f"{total:.1f}")
