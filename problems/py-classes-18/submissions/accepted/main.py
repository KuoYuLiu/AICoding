class Temperature:
    def __init__(self):
        self._celsius = 0.0

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("too cold")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32

t = Temperature()
n = int(input())
for x in map(float, input().split()):
    try:
        t.celsius = x
        print(f"{t.celsius:.1f} {t.fahrenheit:.1f}")
    except ValueError:
        print("不合理")
print(f"{t.celsius:.1f}")
