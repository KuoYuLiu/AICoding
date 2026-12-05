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

class Counter {
    int value = 0;

public:
    void increment() {
        value++;
    }

    void decrement() {
        if (value > 0) value--;
    }

    void reset() {
        value = 0;
    }

    int getValue() const {
        return value;
    }
};

int main() {
    Counter c;
    int q;
    cin >> q;
    while (q--) {
        string cmd;
        cin >> cmd;
        if (cmd == "inc") c.increment();
        else if (cmd == "dec") c.decrement();
        else if (cmd == "reset") c.reset();
        else cout << c.getValue() << "\n";
    }
    return 0;
}
