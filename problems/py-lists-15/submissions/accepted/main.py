n = int(input())
students = []
for _ in range(n):
    name, score = input().split()
    students.append((-int(score), name))
students.sort()
for rank, (neg, name) in enumerate(students, start=1):
    print(rank, name, -neg)
