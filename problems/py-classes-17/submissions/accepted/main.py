class Record:
    def __init__(self, date, category, amount):
        self.date = date
        self.category = category
        self.amount = amount

class Ledger:
    def __init__(self):
        self.records = []

    def add(self, record):
        self.records.append(record)

    def total(self):
        return sum(r.amount for r in self.records)

    def by_category(self):
        result = {}
        for r in self.records:
            result[r.category] = result.get(r.category, 0) + r.amount
        return result

    def biggest(self):
        best = self.records[0]
        for r in self.records:
            if abs(r.amount) > abs(best.amount):
                best = r
        return best

ledger = Ledger()
n = int(input())
for _ in range(n):
    date, cat, amount = input().split()
    ledger.add(Record(date, cat, int(amount)))
print(ledger.total())
for cat, amount in sorted(ledger.by_category().items()):
    print(cat, amount)
b = ledger.biggest()
print(b.date, b.category, b.amount)
