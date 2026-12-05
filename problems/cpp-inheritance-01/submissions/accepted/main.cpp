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

    virtual string sound() const {
        return "...";
    }
};

class Dog : public Animal {
public:
    Dog(string n) : Animal(n) {}
    string sound() const override { return "woof"; }
};

class Cat : public Animal {
public:
    Cat(string n) : Animal(n) {}
    string sound() const override { return "meow"; }
};

class Cow : public Animal {
public:
    Cow(string n) : Animal(n) {}
    string sound() const override { return "moo"; }
};

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string kind, name;
        cin >> kind >> name;
        Animal* a;
        if (kind == "dog") a = new Dog(name);
        else if (kind == "cat") a = new Cat(name);
        else a = new Cow(name);
        cout << a->name << " says " << a->sound() << "\n";
        delete a;
    }
    return 0;
}
