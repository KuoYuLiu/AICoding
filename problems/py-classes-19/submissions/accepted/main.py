class ParkingLot:
    def __init__(self, capacity):
        self.capacity = capacity
        self.slots = {}
        self.cars = {}

    def park(self, plate, time):
        if plate in self.cars:
            print("重複進場")
            return
        for slot in range(1, self.capacity + 1):
            if slot not in self.slots:
                self.slots[slot] = plate
                self.cars[plate] = (slot, time)
                print(f"{plate} 停在 {slot} 號")
                return
        print("車位已滿")

    def leave(self, plate, time):
        if plate not in self.cars:
            print("查無車輛")
            return
        slot, start = self.cars.pop(plate)
        del self.slots[slot]
        minutes = time - start
        hours = max(1, (minutes + 59) // 60)
        print(f"{plate} 費用 {hours * 30}")

    def status(self):
        print(len(self.cars), self.capacity - len(self.cars))

lot = ParkingLot(int(input()))
q = int(input())
for _ in range(q):
    parts = input().split()
    if parts[0] == "in":
        lot.park(parts[1], int(parts[2]))
    elif parts[0] == "out":
        lot.leave(parts[1], int(parts[2]))
    else:
        lot.status()
