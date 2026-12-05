class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(self, name, sid):
        super().__init__(name)
        self.sid = sid

name, sid = input().split()
s = Student(name, sid)
print(s.sid, s.name)
