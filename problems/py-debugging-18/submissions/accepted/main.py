scores = list(map(int, input().split()))
avg = sum(scores) / len(scores)
print(f"{avg:.2f}")
print("及格" if avg >= 60 else "不及格")
