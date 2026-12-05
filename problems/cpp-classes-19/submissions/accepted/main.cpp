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

class Polynomial {
public:
    vector<long long> c;

    explicit Polynomial(vector<long long> coef) : c(coef) {}

    Polynomial add(const Polynomial &o) const {
        vector<long long> r(max(c.size(), o.c.size()), 0);
        for (size_t i = 0; i < c.size(); i++) r[i] += c[i];
        for (size_t i = 0; i < o.c.size(); i++) r[i] += o.c[i];
        return Polynomial(r);
    }

    Polynomial multiply(const Polynomial &o) const {
        vector<long long> r(c.size() + o.c.size() - 1, 0);
        for (size_t i = 0; i < c.size(); i++)
            for (size_t j = 0; j < o.c.size(); j++) r[i + j] += c[i] * o.c[j];
        return Polynomial(r);
    }

    long long evaluate(long long x) const {
        long long v = 0;
        for (int i = c.size() - 1; i >= 0; i--) v = v * x + c[i];
        return v;
    }

    string toString() const {
        string s;
        for (int i = c.size() - 1; i >= 0; i--) {
            if (c[i] == 0) continue;
            long long a = c[i] < 0 ? -c[i] : c[i];
            if (s.empty()) s += c[i] < 0 ? "-" : "";
            else s += c[i] < 0 ? " - " : " + ";
            if (a != 1 || i == 0) s += to_string(a);
            if (i >= 1) s += "x";
            if (i >= 2) s += "^" + to_string(i);
        }
        return s.empty() ? "0" : s;
    }
};

Polynomial readPoly() {
    int n;
    cin >> n;
    vector<long long> c(n + 1);
    for (auto &x : c) cin >> x;
    return Polynomial(c);
}

int main() {
    Polynomial p = readPoly(), q = readPoly();
    long long x;
    cin >> x;
    Polynomial m = p.multiply(q);
    cout << p.add(q).toString() << "\n" << m.toString() << "\n" << m.evaluate(x) << "\n";
    return 0;
}
