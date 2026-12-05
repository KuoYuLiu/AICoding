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

class Expr {
public:
    virtual ~Expr() {}
    virtual long long eval() const = 0;
    virtual string show() const = 0;
};

class Num : public Expr {
    long long v;
public:
    Num(long long v) : v(v) {}
    long long eval() const override { return v; }
    string show() const override { return to_string(v); }
};

class BinOp : public Expr {
protected:
    Expr* left;
    Expr* right;
public:
    BinOp(Expr* l, Expr* r) : left(l), right(r) {}
    ~BinOp() { delete left; delete right; }
    virtual string op() const = 0;
    string show() const override {
        return "(" + left->show() + " " + op() + " " + right->show() + ")";
    }
};

class Add : public BinOp {
public:
    Add(Expr* l, Expr* r) : BinOp(l, r) {}
    string op() const override { return "+"; }
    long long eval() const override { return left->eval() + right->eval(); }
};

class Sub : public BinOp {
public:
    Sub(Expr* l, Expr* r) : BinOp(l, r) {}
    string op() const override { return "-"; }
    long long eval() const override { return left->eval() - right->eval(); }
};

class Mul : public BinOp {
public:
    Mul(Expr* l, Expr* r) : BinOp(l, r) {}
    string op() const override { return "*"; }
    long long eval() const override { return left->eval() * right->eval(); }
};

Expr* parse(istream& in) {
    string t;
    in >> t;
    if (t == "+" || t == "-" || t == "*") {
        Expr* l = parse(in);
        Expr* r = parse(in);
        if (t == "+") return new Add(l, r);
        if (t == "-") return new Sub(l, r);
        return new Mul(l, r);
    }
    return new Num(stoll(t));
}

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        Expr* e = parse(cin);
        cout << e->show() << " = " << e->eval() << "\n";
        delete e;
    }
    return 0;
}
