a, b, c = (x == "1" for x in input().split())
print((a and b) or (a and c) or (b and c))
