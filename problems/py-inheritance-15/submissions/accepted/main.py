class Report:
    def __init__(self, title, values):
        self.title = title
        self.values = values

    def compute(self):
        raise NotImplementedError

    def summary(self):
        return f"{self.title}: {self.compute()}"

class SumReport(Report):
    def compute(self):
        return sum(self.values)

class AvgReport(Report):
    def compute(self):
        return f"{sum(self.values) / len(self.values):.2f}"

class MaxReport(Report):
    def compute(self):
        return max(self.values)

kinds = {"sum": SumReport, "avg": AvgReport, "max": MaxReport}
n = int(input())
for _ in range(n):
    parts = input().split()
    print(kinds[parts[0]](parts[1], list(map(int, parts[2:]))).summary())
