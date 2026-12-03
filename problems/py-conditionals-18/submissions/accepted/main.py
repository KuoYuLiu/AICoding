x, y = map(int, input().split())
if x == 0 and y == 0:
    print("原點")
elif y == 0:
    print("x 軸")
elif x == 0:
    print("y 軸")
elif x > 0 and y > 0:
    print("第一象限")
elif x < 0 and y > 0:
    print("第二象限")
elif x < 0:
    print("第三象限")
else:
    print("第四象限")
