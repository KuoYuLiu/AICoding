class Student:
    def __init__(self, name):
        self.name = name
        self.scores = []

    def add(self, score):
        self.scores.append(score)

    def average(self):
        if not self.scores:
            return 0
        return sum(self.scores) / len(self.scores)

s = Student(input())
for x in input().split():
    s.add(int(x))
print(f"{s.name} {s.average():.1f}")
