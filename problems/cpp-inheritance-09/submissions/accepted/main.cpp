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
    string label;

    Shape(string l) : label(l) {}
    virtual ~Shape() {}
    virtual double area() const = 0;
};

class Rect : public Shape {
    double w, h;
public:
    Rect(string l, double w, double h) : Shape(l), w(w), h(h) {}
    double area() const override { return w * h; }
};

class Square : public Shape {
    double s;
public:
    Square(string l, double s) : Shape(l), s(s) {}
    double area() const override { return s * s; }
};

class Triangle : public Shape {
    double b, h;
public:
    Triangle(string l, double b, double h) : Shape(l), b(b), h(h) {}
    double area() const override { return b * h / 2; }
};

int main() {
    int n;
    cin >> n;
    vector<Shape*> shapes;
    for (int i = 0; i < n; i++) {
        char kind;
        string label;
        double a, b;
        cin >> kind >> label >> a;
        if (kind == 'S') {
            shapes.push_back(new Square(label, a));
        } else {
            cin >> b;
            if (kind == 'R') shapes.push_back(new Rect(label, a, b));
            else shapes.push_back(new Triangle(label, a, b));
        }
    }
    stable_sort(shapes.begin(), shapes.end(), [](Shape* x, Shape* y) {
        return x->area() < y->area();
    });
    cout << fixed << setprecision(1);
    for (Shape* s : shapes) cout << s->label << " " << s->area() << "\n";
    for (Shape* s : shapes) delete s;
    return 0;
}
