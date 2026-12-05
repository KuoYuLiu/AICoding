class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

class Dog(Animal):
    def speak(self):
        return "汪"

class Cat(Animal):
    def speak(self):
        return "喵"

kind, name = input().split()
cls = {"dog": Dog, "cat": Cat}.get(kind, Animal)
a = cls(name)
print(f"{a.name}: {a.speak()}")
