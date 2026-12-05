class Employee:
    def __init__(self, name, base):
        self.name = name
        self.base = base

    def salary(self):
        return self.base

class Manager(Employee):
    def salary(self):
        return self.base * 1.5 + 10000

class Intern(Employee):
    def salary(self):
        return self.base / 2

kinds = {"employee": Employee, "manager": Manager, "intern": Intern}
n = int(input())
staff = []
for _ in range(n):
    kind, name, base = input().split()
    staff.append(kinds[kind](name, int(base)))
total = 0
for e in staff:
    pay = int(e.salary())
    total += pay
    print(e.name, pay)
print(total)
