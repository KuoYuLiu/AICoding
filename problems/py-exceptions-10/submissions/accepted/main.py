try:
    nums = [int(x) for x in input().split()]
    k = int(input())
    print(100 // nums[k])
except ValueError:
    print("輸入錯誤")
except IndexError:
    print("位置錯誤")
except ZeroDivisionError:
    print("除以零")
