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

class Counter {
protected:
    long long count = 0;
public:
    virtual ~Counter() {}

    virtual void increment() {
        count++;
    }

    long long get() const {
        return count;
    }
};

class DoubleCounter : public Counter {
public:
    void increment() override {
        count += 2;
    }
};

class StepCounter : public Counter {
    int step;
public:
    StepCounter(int s) : step(s) {}

    void increment() override {
        count += step;
    }
};

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string kind;
        cin >> kind;
        Counter* c;
        if (kind == "basic") c = new Counter();
        else if (kind == "double") c = new DoubleCounter();
        else {
            int s;
            cin >> s;
            c = new StepCounter(s);
        }
        int k;
        cin >> k;
        for (int j = 0; j < k; j++) c->increment();
        cout << c->get() << "\n";
        delete c;
    }
    return 0;
}
