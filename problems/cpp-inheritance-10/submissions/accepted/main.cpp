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

class Payable {
public:
    virtual ~Payable() {}
    virtual string name() const = 0;
    virtual long long amount() const = 0;
};

class Employee : public Payable {
    string who;
    long long salary;
public:
    Employee(string w, long long s) : who(w), salary(s) {}
    string name() const override { return who; }
    long long amount() const override { return salary; }
};

class Invoice : public Payable {
    string item;
    long long qty, price;
public:
    Invoice(string i, long long q, long long p) : item(i), qty(q), price(p) {}
    string name() const override { return item; }
    long long amount() const override { return qty * price; }
};

class Contractor : public Payable {
    string who;
    long long hours, rate;
public:
    Contractor(string w, long long h, long long r) : who(w), hours(h), rate(r) {}
    string name() const override { return who; }
    long long amount() const override { return hours * rate; }
};

int main() {
    int n;
    cin >> n;
    vector<Payable*> items;
    for (int i = 0; i < n; i++) {
        string kind, name;
        long long a, b;
        cin >> kind >> name >> a;
        if (kind == "employee") {
            items.push_back(new Employee(name, a));
        } else {
            cin >> b;
            if (kind == "invoice") items.push_back(new Invoice(name, a, b));
            else items.push_back(new Contractor(name, a, b));
        }
    }
    long long total = 0;
    for (Payable* p : items) {
        cout << p->name() << " " << p->amount() << "\n";
        total += p->amount();
    }
    cout << "total " << total << "\n";
    for (Payable* p : items) delete p;
    return 0;
}
