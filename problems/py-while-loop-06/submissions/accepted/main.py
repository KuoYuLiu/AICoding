tries = 0
while tries < 3:
    pw = input()
    tries += 1
    if pw == "1234":
        print("登入成功")
        break
    if tries < 3:
        print("密碼錯誤")
else:
    print("帳號已鎖定")
