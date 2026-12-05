def check_age(age):
    if age < 0 or age > 150:
        raise ValueError("年齡不合理")
    return age

n = int(input())
for x in map(int, input().split()):
    try:
        print(f"OK {check_age(x)}")
    except ValueError as e:
        print(e)
