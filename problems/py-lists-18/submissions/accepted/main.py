nums = list(map(int, input().split()))
def show(a):
    print(*a if a else ["空"])
show([x * x for x in nums])
show([x for x in nums if x % 2 == 0])
show([x if x >= 0 else 0 for x in nums])
