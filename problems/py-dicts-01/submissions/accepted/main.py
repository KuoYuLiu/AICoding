phone = {"小明": "0912-111-222", "小華": "0933-444-555", "小美": "0988-777-666"}
name = input()
if name in phone:
    print(phone[name])
else:
    print("查無此人")
