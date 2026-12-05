class Greeter:
    def greet(self, name):
        return f"你好，{name}"

class PoliteGreeter(Greeter):
    def greet(self, name):
        return super().greet(name) + "，很高興見到你！"

class LoudGreeter(Greeter):
    def greet(self, name):
        text = super().greet(name) + "!!!"
        return f"{text} {text}"

kinds = {"plain": Greeter, "polite": PoliteGreeter, "loud": LoudGreeter}
kind, name = input().split()
print(kinds[kind]().greet(name))
