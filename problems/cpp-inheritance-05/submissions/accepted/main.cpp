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
    virtual ~Shape() {}
    virtual string name() const = 0;
    virtual double area() const = 0;
};

class Rect : public Shape {
    double w, h;
public:
    Rect(double w, double h) : w(w), h(h) {}
    string name() const override { return "Rect"; }
    double area() const override { return w * h; }
};

class Square : public Shape {
    double s;
public:
    Square(double s) : s(s) {}
    string name() const override { return "Square"; }
    double area() const override { return s * s; }
};

class Triangle : public Shape {
    double b, h;
public:
    Triangle(double b, double h) : b(b), h(h) {}
    string name() const override { return "Triangle"; }
    double area() const override { return b * h / 2; }
};

int main() {
    int n;
    cin >> n;
    vector<Shape*> shapes;
    for (int i = 0; i < n; i++) {
        char kind;
        double a, b;
        cin >> kind >> a;
        if (kind == 'S') {
            shapes.push_back(new Square(a));
        } else {
            cin >> b;
            if (kind == 'R') shapes.push_back(new Rect(a, b));
            else shapes.push_back(new Triangle(a, b));
        }
    }
    double total = 0;
    cout << fixed << setprecision(1);
    for (Shape* s : shapes) {
        cout << s->name() << " " << s->area() << "\n";
        total += s->area();
    }
    cout << "total " << total << "\n";
    for (Shape* s : shapes) delete s;
    return 0;
}
