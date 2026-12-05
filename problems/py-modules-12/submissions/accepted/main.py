from itertools import permutations

s = input()
for p in sorted("".join(t) for t in permutations(s)):
    print(p)
