import sys

def parse(line):
    a, op, b = line.split()
    return int(a), op, int(b)

def calc(a, op, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    if b == 0:
        return "錯誤"
    if op == "/":
        return a / b
    return a % b

def fmt(value):
    if isinstance(value, float):
        return f"{value:.2f}"
    return str(value)

for line in sys.stdin:
    if line.strip():
        print(fmt(calc(*parse(line))))
