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

class Rectangle {
public:
    long long width, height;

    Rectangle(long long w, long long h) : width(w), height(h) {}

    long long area() const {
        return width * height;
    }
};

class Square : public Rectangle {
public:
    Square(long long side) : Rectangle(side, side) {}
};

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        char kind;
        cin >> kind;
        if (kind == 'R') {
            long long w, h;
            cin >> w >> h;
            Rectangle r(w, h);
            cout << r.area() << "\n";
        } else {
            long long s;
            cin >> s;
            Square sq(s);
            cout << sq.area() << "\n";
        }
    }
    return 0;
}
