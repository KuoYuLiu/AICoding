d1 = int(input())
t1 = int(input())
d2 = int(input())
t2 = int(input())
distance = d1 + d2
minutes = t1 + t2
speed = distance / (minutes / 60)
print(distance)
print(minutes)
print(f"{speed:.2f}")
