roster = set(input().split())
signed = set(input().split())
absent = sorted(roster - signed)
if absent:
    print(len(absent))
    print(*absent)
else:
    print("all present")
