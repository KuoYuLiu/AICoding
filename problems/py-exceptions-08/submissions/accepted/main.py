n = int(input())
for _ in range(n):
    a, op, b = input().split()
    try:
        a, b = int(a), int(b)
        if op == "+":
            print(a + b)
        elif op == "-":
            print(a - b)
        elif op == "*":
            print(a * b)
        else:
            print(f"{a / b:.2f}")
    except ValueError:
        print("格式錯誤")
    except ZeroDivisionError:
        print("不能除以零")
