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
    string brand;
    int wheels;

    Vehicle(string b, int w) : brand(b), wheels(w) {}
    virtual ~Vehicle() {}

    string describe() const {
        return brand + ": " + to_string(wheels) + " wheels";
    }
};

class Car : public Vehicle {
public:
    Car(string b) : Vehicle(b, 4) {}
};

class Bike : public Vehicle {
public:
    Bike(string b) : Vehicle(b, 2) {}
};

int main() {
    int n, total = 0;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string kind, brand;
        cin >> kind >> brand;
        Vehicle* v;
        if (kind == "car") v = new Car(brand);
        else v = new Bike(brand);
        cout << v->describe() << "\n";
        total += v->wheels;
        delete v;
    }
    cout << "total " << total << "\n";
    return 0;
}
