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

class Shape {
public:
    string name;

    Shape(string n) : name(n) {}
    virtual ~Shape() {}
    virtual bool contains(long long x, long long y) const = 0;
};

class Rect : public Shape {
    long long x1, y1, x2, y2;
public:
    Rect(string n, long long a, long long b, long long c, long long d)
        : Shape(n), x1(min(a, c)), y1(min(b, d)), x2(max(a, c)), y2(max(b, d)) {}

    bool contains(long long x, long long y) const override {
        return x1 <= x && x <= x2 && y1 <= y && y <= y2;
    }
};

class Circle : public Shape {
    long long cx, cy, r;
public:
    Circle(string n, long long cx, long long cy, long long r) : Shape(n), cx(cx), cy(cy), r(r) {}

    bool contains(long long x, long long y) const override {
        long long dx = x - cx, dy = y - cy;
        return dx * dx + dy * dy <= r * r;
    }
};

class Triangle : public Shape {
    long long xs[3], ys[3];

    static long long cross(long long ax, long long ay, long long bx, long long by, long long px, long long py) {
        return (bx - ax) * (py - ay) - (by - ay) * (px - ax);
    }
public:
    Triangle(string n, const long long* p) : Shape(n) {
        for (int i = 0; i < 3; i++) {
            xs[i] = p[2 * i];
            ys[i] = p[2 * i + 1];
        }
    }

    bool contains(long long x, long long y) const override {
        bool neg = false, pos = false;
        for (int i = 0; i < 3; i++) {
            int j = (i + 1) % 3;
            long long c = cross(xs[i], ys[i], xs[j], ys[j], x, y);
            if (c < 0) neg = true;
            if (c > 0) pos = true;
        }
        return !(neg && pos);
    }
};

int main() {
    int n;
    cin >> n;
    vector<Shape*> shapes;
    for (int i = 0; i < n; i++) {
        char kind;
        string name;
        cin >> kind >> name;
        if (kind == 'R') {
            long long a, b, c, d;
            cin >> a >> b >> c >> d;
            shapes.push_back(new Rect(name, a, b, c, d));
        } else if (kind == 'C') {
            long long cx, cy, r;
            cin >> cx >> cy >> r;
            shapes.push_back(new Circle(name, cx, cy, r));
        } else {
            long long p[6];
            for (int k = 0; k < 6; k++) cin >> p[k];
            shapes.push_back(new Triangle(name, p));
        }
    }
    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        long long x, y;
        cin >> x >> y;
        string out;
        for (Shape* s : shapes) {
            if (s->contains(x, y)) out += (out.empty() ? "" : " ") + s->name;
        }
        cout << (out.empty() ? "none" : out) << "\n";
    }
    for (Shape* s : shapes) delete s;
    return 0;
}
