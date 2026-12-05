#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
using namespace std;

class Item {
public:
    string name;
    long long price, qty;

    Item(string n, long long p, long long q) : name(n), price(p), qty(q) {}
};

class Cart {
    vector<Item> items;

public:
    void add(const string &name, long long price, long long qty) {
        for (auto &it : items)
            if (it.name == name) {
                it.qty += qty;
                return;
            }
        items.push_back(Item(name, price, qty));
    }

    bool remove(const string &name) {
        for (size_t i = 0; i < items.size(); i++)
            if (items[i].name == name) {
                items.erase(items.begin() + i);
                return true;
            }
        return false;
    }

    long long total() const {
        long long t = 0;
        for (auto &it : items) t += it.price * it.qty;
        return t;
    }

    void list() const {
        if (items.empty()) cout << "empty";
        for (size_t i = 0; i < items.size(); i++) cout << (i ? " " : "") << items[i].name << " x" << items[i].qty;
        cout << "\n";
    }
};

int main() {
    Cart cart;
    int q;
    cin >> q;
    while (q--) {
        string cmd, name;
        cin >> cmd;
        if (cmd == "add") {
            long long p, n;
            cin >> name >> p >> n;
            cart.add(name, p, n);
        } else if (cmd == "remove") {
            cin >> name;
            if (!cart.remove(name)) cout << "no " << name << "\n";
        } else if (cmd == "total") {
            cout << cart.total() << "\n";
        } else {
            cart.list();
        }
    }
    return 0;
}
