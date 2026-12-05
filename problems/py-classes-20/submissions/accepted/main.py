class Poly:
    def __init__(self, coeffs):
        self.c = coeffs[:]
        while len(self.c) > 1 and self.c[-1] == 0:
            self.c.pop()

    def __add__(self, other):
        n = max(len(self.c), len(other.c))
        return Poly([(self.c[i] if i < len(self.c) else 0) + (other.c[i] if i < len(other.c) else 0) for i in range(n)])

    def __mul__(self, other):
        out = [0] * (len(self.c) + len(other.c) - 1)
        for i, a in enumerate(self.c):
            for j, b in enumerate(other.c):
                out[i + j] += a * b
        return Poly(out)

    def evaluate(self, x):
        return sum(a * x ** i for i, a in enumerate(self.c))

    def __str__(self):
        terms = []
        for i in range(len(self.c) - 1, -1, -1):
            a = self.c[i]
            if a == 0:
                continue
            sign = "-" if a < 0 else "+"
            k = abs(a)
            if i == 0:
                body = str(k)
            else:
                body = ("" if k == 1 else str(k)) + ("x" if i == 1 else f"x^{i}")
            terms.append((sign, body))
        if not terms:
            return "0"
        first_sign, first = terms[0]
        text = ("-" if first_sign == "-" else "") + first
        for sign, body in terms[1:]:
            text += f" {sign} {body}"
        return text

p = Poly(list(map(int, input().split())))
q = Poly(list(map(int, input().split())))
x = int(input())
print(p)
print(q)
print(p + q)
print(p * q)
print((p * q).evaluate(x))
