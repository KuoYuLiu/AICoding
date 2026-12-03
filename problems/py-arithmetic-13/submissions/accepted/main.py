s = int(input())
days = s // 86400
s %= 86400
hours = s // 3600
s %= 3600
minutes = s // 60
seconds = s % 60
print(days, hours, minutes, seconds)
