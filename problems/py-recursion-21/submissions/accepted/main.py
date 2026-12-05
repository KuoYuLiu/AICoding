s = input()
pos = 0

def expr():
    global pos
    value = term()
    while pos < len(s) and s[pos] == "+":
        pos += 1
        value += term()
    return value

def term():
    global pos
    value = factor()
    while pos < len(s) and s[pos] == "*":
        pos += 1
        value *= factor()
    return value

def factor():
    global pos
    if s[pos] == "(":
        pos += 1
        value = expr()
        pos += 1
        return value
    start = pos
    while pos < len(s) and s[pos].isdigit():
        pos += 1
    return int(s[start:pos])

print(expr())
