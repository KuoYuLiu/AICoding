def countdown(n):
    if n == 0:
        print("發射！")
        return
    print(n)
    countdown(n - 1)

countdown(int(input()))
