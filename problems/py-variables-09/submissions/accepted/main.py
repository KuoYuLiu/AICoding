height_cm = int(input())
weight = int(input())
height_m = height_cm / 100
bmi = weight / (height_m * height_m)
print(f"{bmi:.1f}")
