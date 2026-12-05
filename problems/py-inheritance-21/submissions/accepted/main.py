class Unit:
    def __init__(self, name, hp, atk):
        self.name = name
        self.hp = hp
        self.atk = atk

    def alive(self):
        return self.hp > 0

    def take(self, damage):
        self.hp -= damage

    def pick(self, enemies):
        living = [e for e in enemies if e.alive()]
        return min(living, key=lambda e: e.hp) if living else None

    def act(self, allies, enemies):
        target = self.pick(enemies)
        if target:
            target.take(self.atk)

class Archer(Unit):
    def pick(self, enemies):
        living = [e for e in enemies if e.alive()]
        return max(living, key=lambda e: e.hp) if living else None

class Knight(Unit):
    def take(self, damage):
        super().take(max(1, damage - 3))

class Healer(Unit):
    def act(self, allies, enemies):
        living = [a for a in allies if a.alive()]
        target = min(living, key=lambda a: a.hp)
        target.hp += self.atk

kinds = {"unit": Unit, "archer": Archer, "knight": Knight, "healer": Healer}

def read(n):
    team = []
    for _ in range(n):
        kind, name, hp, atk = input().split()
        team.append(kinds[kind](name, int(hp), int(atk)))
    return team

a, b = map(int, input().split())
team_a, team_b = read(a), read(b)
result = "draw"
for turn in range(1, 101):
    for side, allies, enemies in (("A", team_a, team_b), ("B", team_b, team_a)):
        for unit in allies:
            if unit.alive():
                unit.act(allies, enemies)
        if not any(e.alive() for e in enemies):
            result = f"{side} wins in {turn}"
            break
    if result != "draw":
        break
print(result)
