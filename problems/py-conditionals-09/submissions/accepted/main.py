h, w = map(int, input().split())
bmi = w / (h / 100) ** 2
if bmi < 18.5:
    print("過輕")
elif bmi < 24:
    print("正常")
elif bmi < 27:
    print("過重")
else:
    print("肥胖")
