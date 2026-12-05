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

class Circle {
public:
    double r;

    explicit Circle(double radius) : r(radius) {}

    double area() const {
        return M_PI * r * r;
    }

    double circumference() const {
        return 2 * M_PI * r;
    }
};

int main() {
    int n;
    cin >> n;
    cout << fixed << setprecision(2);
    for (int i = 0; i < n; i++) {
        double r;
        cin >> r;
        Circle c(r);
        cout << c.area() << " " << c.circumference() << "\n";
    }
    return 0;
}
