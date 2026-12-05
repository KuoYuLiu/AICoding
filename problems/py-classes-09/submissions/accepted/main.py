class Ticket:
    count = 0

    def __init__(self, name):
        Ticket.count += 1
        self.number = Ticket.count
        self.name = name

tickets = [Ticket(name) for name in input().split()]
for t in tickets:
    print(t.name, t.number)
print(f"共 {Ticket.count} 張")
