class Stack(list):
    def push(self, x):
        self.append(x)

    def peek(self):
        return self[-1] if self else None

s = Stack()
q = int(input())
for _ in range(q):
    parts = input().split()
    if parts[0] == "push":
        s.push(int(parts[1]))
    elif parts[0] == "pop":
        print(s.pop() if s else "empty")
    elif parts[0] == "peek":
        print(s.peek())
    else:
        print(len(s))
print(list(s))
