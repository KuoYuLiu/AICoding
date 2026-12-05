class Dog:
    def __init__(self, name):
        self.name = name

    def bark(self, times):
        return f"{self.name}: " + "汪" * times

name, times = input().split()
print(Dog(name).bark(int(times)))
