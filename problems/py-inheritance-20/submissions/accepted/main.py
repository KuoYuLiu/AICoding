class Expr:
    def eval(self):
        raise NotImplementedError

class Num(Expr):
    def __init__(self, value):
        self.value = value

    def eval(self):
        return self.value

    def __str__(self):
        return str(self.value)

class Add(Expr):
    def __init__(self, left, right):
        self.left = left
        self.right = right

    def eval(self):
        return self.left.eval() + self.right.eval()

    def __str__(self):
        return f"({self.left} + {self.right})"

class Mul(Add):
    def eval(self):
        return self.left.eval() * self.right.eval()

    def __str__(self):
        return f"({self.left} * {self.right})"

class Neg(Expr):
    def __init__(self, inner):
        self.inner = inner

    def eval(self):
        return -self.inner.eval()

    def __str__(self):
        return f"-{self.inner}"

tokens = input().split()
pos = 0

def build():
    global pos
    token = tokens[pos]
    pos += 1
    if token == "+":
        return Add(build(), build())
    if token == "*":
        return Mul(build(), build())
    if token == "neg":
        return Neg(build())
    return Num(int(token))

tree = build()
print(f"{tree} = {tree.eval()}")
