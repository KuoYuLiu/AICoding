days = ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
k, n = map(int, input().split())
print(days[(k + n) % 7])
