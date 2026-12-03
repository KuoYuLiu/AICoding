a, b = input().split()
if a == b:
    print("平手")
elif (a == "剪刀" and b == "布") or (a == "石頭" and b == "剪刀") or (a == "布" and b == "石頭"):
    print("玩家1勝")
else:
    print("玩家2勝")
