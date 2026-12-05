class StackError(Exception):
    pass

stack = []

def pop2():
    if len(stack) < 2:
        raise StackError()
    a = stack.pop()
    b = stack.pop()
    return a, b

q = int(input())
for i in range(1, q + 1):
    parts = input().split()
    try:
        if parts[0] == "push" and len(parts) == 2:
            stack.append(int(parts[1]))
        elif parts[0] == "print" and len(parts) == 1:
            if not stack:
                raise StackError()
            print(stack[-1])
        elif parts[0] in ("add", "sub", "mul", "div") and len(parts) == 1:
            a, b = pop2()
            if parts[0] == "div" and a == 0:
                stack.append(b)
                stack.append(a)
                raise ZeroDivisionError()
            result = {"add": b + a, "sub": b - a, "mul": b * a}.get(parts[0])
            stack.append(result if parts[0] != "div" else b // a)
        else:
            raise ValueError()
    except StackError:
        print(f"第 {i} 行堆疊不足")
    except ZeroDivisionError:
        print(f"第 {i} 行除以零")
    except ValueError:
        print(f"第 {i} 行語法錯誤")
