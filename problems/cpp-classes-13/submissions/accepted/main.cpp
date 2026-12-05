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

class Vec2 {
public:
    long long x, y;

    Vec2(long long x, long long y) : x(x), y(y) {}

    Vec2 operator+(const Vec2 &o) const {
        return Vec2(x + o.x, y + o.y);
    }

    Vec2 operator-(const Vec2 &o) const {
        return Vec2(x - o.x, y - o.y);
    }

    Vec2 operator*(long long k) const {
        return Vec2(x * k, y * k);
    }

    long long dot(const Vec2 &o) const {
        return x * o.x + y * o.y;
    }

    double length() const {
        return sqrt((double)(x * x + y * y));
    }
};

ostream &operator<<(ostream &os, const Vec2 &v) {
    return os << "(" << v.x << ", " << v.y << ")";
}

int main() {
    long long ax, ay, bx, by, k;
    cin >> ax >> ay >> bx >> by >> k;
    Vec2 a(ax, ay), b(bx, by);
    cout << a + b << "\n" << a - b << "\n" << a * k << "\n" << a.dot(b) << "\n";
    cout << fixed << setprecision(3) << a.length() << "\n";
    return 0;
}
