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

class Employee {
public:
    string name;
    long long base;

    Employee(string n, long long b) : name(n), base(b) {}
    virtual ~Employee() {}

    virtual long long salary() const {
        return base;
    }
};

class Manager : public Employee {
    long long bonus;
public:
    Manager(string n, long long b, long long bonus) : Employee(n, b), bonus(bonus) {}

    long long salary() const override {
        return Employee::salary() + bonus;
    }
};

class Intern : public Employee {
public:
    Intern(string n, long long b) : Employee(n, b) {}

    long long salary() const override {
        return Employee::salary() / 2;
    }
};

int main() {
    int n;
    cin >> n;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        char kind;
        string name;
        long long base;
        cin >> kind >> name >> base;
        Employee* e;
        if (kind == 'M') {
            long long bonus;
            cin >> bonus;
            e = new Manager(name, base, bonus);
        } else if (kind == 'I') {
            e = new Intern(name, base);
        } else {
            e = new Employee(name, base);
        }
        cout << e->name << " " << e->salary() << "\n";
        total += e->salary();
        delete e;
    }
    cout << "total " << total << "\n";
    return 0;
}
