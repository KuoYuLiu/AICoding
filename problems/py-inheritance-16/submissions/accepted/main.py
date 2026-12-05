class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def bonus(self):
        return self.salary

class Manager(Employee):
    def __init__(self, name, salary):
        super().__init__(name, salary)
        self.team = []

    def add(self, emp):
        self.team.append(emp)

    def bonus(self):
        return self.salary * 2 + 5000 * len(self.team)

class Director(Manager):
    def bonus(self):
        return super().bonus() + 100000

kinds = {"employee": Employee, "manager": Manager, "director": Director}
people = {}
n = int(input())
for _ in range(n):
    kind, name, salary = input().split()
    people[name] = kinds[kind](name, int(salary))
m = int(input())
for _ in range(m):
    boss, member = input().split()
    people[boss].add(people[member])
for p in sorted(people.values(), key=lambda p: (-p.bonus(), p.name)):
    print(p.name, p.bonus())
