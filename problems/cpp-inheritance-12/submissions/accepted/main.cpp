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

class Product {
public:
    string name;
    long long price, qty;

    Product(string n, long long p, long long q) : name(n), price(p), qty(q) {}
    virtual ~Product() {}

    virtual long long finalPrice() const {
        return price * qty;
    }
};

class DiscountProduct : public Product {
    int percent;
public:
    DiscountProduct(string n, long long p, long long q, int d) : Product(n, p, q), percent(d) {}

    long long finalPrice() const override {
        return Product::finalPrice() * (100 - percent) / 100;
    }
};

class BundleProduct : public Product {
public:
    BundleProduct(string n, long long p, long long q) : Product(n, p, q) {}

    long long finalPrice() const override {
        return price * (qty - qty / 3);
    }
};

int main() {
    int n;
    cin >> n;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        string kind, name;
        long long price, qty;
        cin >> kind >> name >> price >> qty;
        Product* p;
        if (kind == "discount") {
            int d;
            cin >> d;
            p = new DiscountProduct(name, price, qty, d);
        } else if (kind == "bundle") {
            p = new BundleProduct(name, price, qty);
        } else {
            p = new Product(name, price, qty);
        }
        cout << p->name << " " << p->finalPrice() << "\n";
        total += p->finalPrice();
        delete p;
    }
    cout << "total " << total << "\n";
    return 0;
}
