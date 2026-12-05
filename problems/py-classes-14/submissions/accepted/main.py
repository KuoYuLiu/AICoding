class Stack:
    def __init__(self):
        self.data = []

    def push(self, x):
        self.data.append(x)

    def pop(self):
        return self.data.pop() if self.data else None

    def peek(self):
        return self.data[-1] if self.data else None

    def is_empty(self):
        return not self.data

    def size(self):
        return len(self.data)

pairs = {")": "(", "]": "[", "}": "{"}
s = Stack()
ok = True
for ch in input():
    if ch in "([{":
        s.push(ch)
    elif s.pop() != pairs[ch]:
        ok = False
        break
print("yes" if ok and s.is_empty() else "no")
