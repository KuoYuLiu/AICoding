def c_to_f(c):
    return c * 9 / 5 + 32

n = int(input())
for c in map(int, input().split()):
    print(f"{c_to_f(c):.1f}")
