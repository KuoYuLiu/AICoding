def bmi(height_cm, weight_kg):
    h = height_cm / 100
    return weight_kg / (h * h)

n = int(input())
for _ in range(n):
    h, w = map(int, input().split())
    print(f"{bmi(h, w):.1f}")
