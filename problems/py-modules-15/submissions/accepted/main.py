from datetime import date

def parse(text):
    y, m, d = map(int, text.split("-"))
    return date(y, m, d)

a = parse(input())
b = parse(input())
print(abs((b - a).days))
