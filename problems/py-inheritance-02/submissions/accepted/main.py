class Person:
    def __init__(self, name):
        self.name = name

    def hello(self):
        return f"我是 {self.name}"

class Student(Person):
    pass

s = Student(input())
print(s.hello())
print(isinstance(s, Person))
