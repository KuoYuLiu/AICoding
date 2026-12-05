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

class Animal {
public:
    string name;

    Animal(string n) : name(n) {}
    virtual ~Animal() {}

    virtual string kind() const { return "animal"; }
    virtual bool canFly() const { return false; }
    virtual string move() const { return "walks"; }

    string describe() const {
        return name + " is " + kind() + ", " + (canFly() ? "can fly" : "cannot fly") + ", " + move();
    }
};

class Bird : public Animal {
public:
    Bird(string n) : Animal(n) {}
    string kind() const override { return "bird"; }
    bool canFly() const override { return true; }
    string move() const override { return "flies"; }
};

class Penguin : public Bird {
public:
    Penguin(string n) : Bird(n) {}
    string kind() const override { return "penguin, a kind of " + Bird::kind(); }
    bool canFly() const override { return false; }
    string move() const override { return "swims"; }
};

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string type, name;
        cin >> type >> name;
        Animal* a;
        if (type == "bird") a = new Bird(name);
        else if (type == "penguin") a = new Penguin(name);
        else a = new Animal(name);
        cout << a->describe() << "\n";
        delete a;
    }
    return 0;
}
