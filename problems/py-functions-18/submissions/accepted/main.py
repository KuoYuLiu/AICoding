def apply_all(func, nums):
    return [func(x) for x in nums]

def double(x):
    return x * 2

def square(x):
    return x * x

def negate(x):
    return -x

nums = list(map(int, input().split()))
for f in (double, square, negate):
    print(*apply_all(f, nums))
