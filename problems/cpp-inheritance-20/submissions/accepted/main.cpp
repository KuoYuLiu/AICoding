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

typedef vector<long long> Stack;

class Command {
public:
    virtual ~Command() {}
    virtual bool execute(Stack& s) = 0;
    virtual void undo(Stack& s) = 0;
};

class Push : public Command {
    long long v;
public:
    Push(long long v) : v(v) {}
    bool execute(Stack& s) override { s.push_back(v); return true; }
    void undo(Stack& s) override { s.pop_back(); }
};

class Pop : public Command {
    long long saved = 0;
public:
    bool execute(Stack& s) override {
        if (s.empty()) return false;
        saved = s.back();
        s.pop_back();
        return true;
    }
    void undo(Stack& s) override { s.push_back(saved); }
};

class Binary : public Command {
    long long a = 0, b = 0;
protected:
    virtual long long apply(long long a, long long b) const = 0;
public:
    bool execute(Stack& s) override {
        if (s.size() < 2) return false;
        b = s.back(); s.pop_back();
        a = s.back(); s.pop_back();
        s.push_back(apply(a, b));
        return true;
    }
    void undo(Stack& s) override {
        s.pop_back();
        s.push_back(a);
        s.push_back(b);
    }
};

class Add : public Binary {
protected:
    long long apply(long long a, long long b) const override { return a + b; }
};

class Mul : public Binary {
protected:
    long long apply(long long a, long long b) const override { return a * b; }
};

class Dup : public Command {
public:
    bool execute(Stack& s) override {
        if (s.empty()) return false;
        s.push_back(s.back());
        return true;
    }
    void undo(Stack& s) override { s.pop_back(); }
};

class Swap : public Command {
public:
    bool execute(Stack& s) override {
        if (s.size() < 2) return false;
        swap(s[s.size() - 1], s[s.size() - 2]);
        return true;
    }
    void undo(Stack& s) override { execute(s); }
};

int main() {
    Stack st;
    vector<Command*> history;
    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        string cmd;
        cin >> cmd;
        if (cmd == "print") {
            if (st.empty()) cout << "empty\n";
            else cout << st.back() << "\n";
            continue;
        }
        if (cmd == "undo") {
            if (history.empty()) {
                cout << "nothing to undo\n";
            } else {
                history.back()->undo(st);
                delete history.back();
                history.pop_back();
            }
            continue;
        }
        Command* c;
        if (cmd == "push") {
            long long n;
            cin >> n;
            c = new Push(n);
        } else if (cmd == "pop") c = new Pop();
        else if (cmd == "add") c = new Add();
        else if (cmd == "mul") c = new Mul();
        else if (cmd == "dup") c = new Dup();
        else c = new Swap();
        if (c->execute(st)) {
            history.push_back(c);
        } else {
            cout << "error\n";
            delete c;
        }
    }
    for (Command* c : history) delete c;
    return 0;
}
