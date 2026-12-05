#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
#include <memory>
using namespace std;

class Vehicle {
public:
    string plate;

    Vehicle(string p) : plate(p) {}
    virtual ~Vehicle() {}
    virtual int fee(int hours) const = 0;
};

class Car : public Vehicle {
public:
    Car(string p) : Vehicle(p) {}
    int fee(int hours) const override { return 30 * (hours - 1); }
};

class Motorcycle : public Vehicle {
public:
    Motorcycle(string p) : Vehicle(p) {}
    int fee(int hours) const override { return min(100, 10 * hours); }
};

class Truck : public Vehicle {
public:
    Truck(string p) : Vehicle(p) {}
    int fee(int hours) const override { return max(100, 50 * hours); }
};

class ElectricCar : public Car {
public:
    ElectricCar(string p) : Car(p) {}
    int fee(int hours) const override { return Car::fee(hours) / 2; }
};

int main() {
    int n;
    cin >> n;
    long long total = 0;
    int best = -1;
    string bestPlate;
    for (int i = 0; i < n; i++) {
        string kind, plate;
        int hours;
        cin >> kind >> plate >> hours;
        Vehicle* v;
        if (kind == "car") v = new Car(plate);
        else if (kind == "motorcycle") v = new Motorcycle(plate);
        else if (kind == "truck") v = new Truck(plate);
        else v = new ElectricCar(plate);
        int fee = v->fee(hours);
        cout << v->plate << " " << fee << "\n";
        total += fee;
        if (fee > best) {
            best = fee;
            bestPlate = v->plate;
        }
        delete v;
    }
    cout << "total " << total << "\n";
    cout << "max " << bestPlate << "\n";
    return 0;
}
