s = input().replace(" ", "")
terms = []
num = 0
op = "+"
for i, ch in enumerate(s):
    if ch.isdigit():
        num = num * 10 + int(ch)
    if not ch.isdigit() or i == len(s) - 1:
        if op == "+":
            terms.append(num)
        elif op == "-":
            terms.append(-num)
        else:
            terms.append(terms.pop() * num)
        op = ch
        num = 0
print(sum(terms))
