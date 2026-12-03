data = {}
for _ in range(int(input())):
    cls, name, score = input().split()
    data.setdefault(cls, {})[name] = int(score)
for _ in range(int(input())):
    cls, name = input().split()
    if cls not in data:
        print("無此班級")
    elif name not in data[cls]:
        print("無此學生")
    else:
        print(data[cls][name])
