import bisect

cuts = list(map(int, input().split()))
names = "EDCBAS"
print("".join(names[bisect.bisect_right(cuts, s)] for s in map(int, input().split())))
