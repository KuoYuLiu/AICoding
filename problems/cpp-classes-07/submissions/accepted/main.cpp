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

class Clock {
    int total;

public:
    Clock(int h, int m) : total(h * 60 + m) {}

    void addMinutes(int k) {
        total = ((total + k) % 1440 + 1440) % 1440;
    }

    string toString() const {
        string h = to_string(total / 60), m = to_string(total % 60);
        return (h.size() < 2 ? "0" + h : h) + ":" + (m.size() < 2 ? "0" + m : m);
    }
};

int main() {
    int h, m, q, k;
    cin >> h >> m >> q;
    Clock c(h, m);
    while (q--) {
        cin >> k;
        c.addMinutes(k);
        cout << c.toString() << "\n";
    }
    return 0;
}
