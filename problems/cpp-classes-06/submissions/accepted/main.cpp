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

class Point {
public:
    double x, y;

    Point() : x(0), y(0) {}

    Point(double x, double y) : x(x), y(y) {}

    double distanceTo(const Point &o) const {
        return sqrt((x - o.x) * (x - o.x) + (y - o.y) * (y - o.y));
    }

    Point midpoint(const Point &o) const {
        return Point((x + o.x) / 2, (y + o.y) / 2);
    }
};

int main() {
    int q;
    cin >> q;
    while (q--) {
        string kind;
        double x, y;
        cin >> kind >> x >> y;
        Point a, b(x, y);
        if (kind == "pair") {
            double x2, y2;
            cin >> x2 >> y2;
            a = Point(x, y);
            b = Point(x2, y2);
        }
        Point m = a.midpoint(b);
        cout << fixed << setprecision(3) << a.distanceTo(b) << " " << setprecision(1) << m.x << " " << m.y << "\n";
    }
    return 0;
}
