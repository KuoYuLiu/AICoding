class Vehicle:
    pass

class Car(Vehicle):
    pass

class Bike(Vehicle):
    pass

kinds = {"car": Car, "bike": Bike, "vehicle": Vehicle}
items = [kinds[k]() for k in input().split()]
print(sum(isinstance(x, Vehicle) for x in items), sum(isinstance(x, Car) for x in items), sum(isinstance(x, Bike) for x in items))
