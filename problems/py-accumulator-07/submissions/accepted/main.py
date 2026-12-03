n = int(input())
pos = 0
neg = 0
for x in map(int, input().split()):
    if x > 0:
        pos += x
    elif x < 0:
        neg += x
print(pos, neg)
