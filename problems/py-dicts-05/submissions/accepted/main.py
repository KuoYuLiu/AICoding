scores = {"國文": 85, "英文": 92, "數學": 78}
b = int(input())
for subject, score in scores.items():
    print(subject, min(score + b, 100))
