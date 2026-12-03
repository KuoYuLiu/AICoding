a, g = map(int, input().split())
if g > a:
    print("太大了")
elif g < a:
    print("太小了")
else:
    print("答對了")
if g != a and abs(g - a) <= 5:
    print("很接近了")
