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

class Fraction {
public:
    long long num, den;

    Fraction(long long a, long long b) {
        if (b < 0) {
            a = -a;
            b = -b;
        }
        long long g = gcd(a < 0 ? -a : a, b);
        num = a / g;
        den = b / g;
    }

    Fraction add(const Fraction &o) const {
        return Fraction(num * o.den + o.num * den, den * o.den);
    }

    Fraction multiply(const Fraction &o) const {
        return Fraction(num * o.num, den * o.den);
    }

    string toString() const {
        return den == 1 ? to_string(num) : to_string(num) + "/" + to_string(den);
    }

private:
    static long long gcd(long long a, long long b) {
        return b == 0 ? a : gcd(b, a % b);
    }
};

int main() {
    int q;
    cin >> q;
    while (q--) {
        long long a, b, c, d;
        string op;
        cin >> a >> b >> op >> c >> d;
        Fraction x(a, b), y(c, d);
        cout << (op == "+" ? x.add(y) : x.multiply(y)).toString() << "\n";
    }
    return 0;
}
