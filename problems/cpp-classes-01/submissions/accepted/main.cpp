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

class Rectangle {
public:
    long long width, height;

    Rectangle(long long w, long long h) : width(w), height(h) {}

    long long area() const {
        return width * height;
    }

    long long perimeter() const {
        return 2 * (width + height);
    }
};

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        long long w, h;
        cin >> w >> h;
        Rectangle r(w, h);
        cout << r.area() << " " << r.perimeter() << "\n";
    }
    return 0;
}
