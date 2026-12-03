def add_name(name, names=None):
    if names is None:
        names = []
    names.append(name)
    return names

for _ in range(int(input())):
    print(*add_name(input()))
