class AppError(Exception):
    pass

class InputError(AppError):
    pass

class RangeError(AppError):
    pass

def read_score(text):
    try:
        score = int(text)
    except ValueError:
        raise InputError(text)
    if not 0 <= score <= 100:
        raise RangeError(text)
    return score

n = int(input())
errors = 0
for _ in range(n):
    text = input().strip()
    try:
        try:
            print(read_score(text))
        except InputError as e:
            print(f"輸入錯誤：{e}")
            raise
        except RangeError as e:
            print(f"範圍錯誤：{e}")
            raise
    except AppError:
        errors += 1
print(errors)
