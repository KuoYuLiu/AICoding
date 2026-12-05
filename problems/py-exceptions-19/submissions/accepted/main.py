import math

def parse_fraction(text):
    if "/" not in text:
        raise ValueError(text)
    a, b = text.split("/", 1)
    a, b = int(a), int(b)
    if b == 0:
        raise ZeroDivisionError(text)
    return a, b

n = int(input())
num, den = 0, 1
for i in range(1, n + 1):
    try:
        a, b = parse_fraction(input().strip())
    except ZeroDivisionError:
        print(f"第 {i} 行分母為零")
        continue
    except ValueError:
        print(f"第 {i} 行格式錯誤")
        continue
    num, den = num * b + a * den, den * b
    g = math.gcd(num, den)
    num, den = num // g, den // g
if den < 0:
    num, den = -num, -den
print(num if den == 1 else f"{num}/{den}")
