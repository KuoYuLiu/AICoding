class Time:
    def __init__(self, h, m):
        total = (h * 60 + m) % (24 * 60)
        self.h = total // 60
        self.m = total % 60

    def add_minutes(self, minutes):
        return Time(self.h, self.m + minutes)

    def __str__(self):
        return f"{self.h:02d}:{self.m:02d}"

h, m = map(int, input().split(":"))
t = Time(h, m)
n = int(input())
for x in map(int, input().split()):
    t = t.add_minutes(x)
    print(t)
