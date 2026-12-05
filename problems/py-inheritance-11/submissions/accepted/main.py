class Character:
    def __init__(self, name, hp, atk):
        self.name = name
        self.hp = hp
        self.atk = atk

    def take(self, damage):
        self.hp -= damage

    def attack(self, other):
        other.take(self.atk)

    def alive(self):
        return self.hp > 0

class Warrior(Character):
    def take(self, damage):
        super().take(damage // 2)

class Mage(Character):
    def attack(self, other):
        other.take(self.atk * 2)
        self.hp -= 5

kinds = {"warrior": Warrior, "mage": Mage, "character": Character}
def read():
    kind, name, hp, atk = input().split()
    return kinds[kind](name, int(hp), int(atk))

a, b = read(), read()
while True:
    a.attack(b)
    print(f"{a.name} -> {b.name} {b.hp}")
    if not b.alive():
        print(f"{a.name} wins")
        break
    if not a.alive():
        print(f"{b.name} wins")
        break
    a, b = b, a
