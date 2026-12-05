class Counter:
    def __init__(self):
        self.value = 0

    def click(self):
        self.value += 1

    def reset(self):
        self.value = 0

counter = Counter()
for ch in input():
    if ch == "c":
        counter.click()
    else:
        counter.reset()
print(counter.value)
