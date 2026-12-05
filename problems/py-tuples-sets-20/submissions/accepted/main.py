def busy(line):
    hours = set()
    for part in line.split():
        a, b = map(int, part.split("-"))
        hours |= set(range(a, b))
    return hours

free = set(range(24)) - busy(input()) - busy(input())
print(" ".join(map(str, sorted(free))) if free else "none")
