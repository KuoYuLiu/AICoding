class Animal:
    def __init__(self, name):
        self.name = name

    def describe(self):
        return f"{self.name}是動物"

class Mammal(Animal):
    def describe(self):
        return super().describe() + "，是哺乳類"

class Dog(Mammal):
    def describe(self):
        return super().describe() + "，是狗"

kinds = {"animal": Animal, "mammal": Mammal, "dog": Dog}
kind, name = input().split()
cls = kinds[kind]
print(cls(name).describe())
print(" > ".join(c.__name__ for c in cls.__mro__ if c is not object))
