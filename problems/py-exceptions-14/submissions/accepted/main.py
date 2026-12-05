n = int(input())
for _ in range(n):
    text = input()
    try:
        value = int(text)
        kind = "int"
    except ValueError:
        try:
            value = float(text)
            kind = "float"
        except ValueError:
            value = text
            kind = "str"
    print(kind, value)
