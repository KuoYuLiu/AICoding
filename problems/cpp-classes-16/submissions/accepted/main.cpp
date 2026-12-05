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

class Thermostat {
    int temp = 20;

public:
    bool set(int t) {
        if (t < 10 || t > 30) return false;
        temp = t;
        return true;
    }

    bool up() {
        return set(temp + 1);
    }

    bool down() {
        return set(temp - 1);
    }

    int get() const {
        return temp;
    }
};

int main() {
    Thermostat th;
    int q;
    cin >> q;
    while (q--) {
        string cmd;
        cin >> cmd;
        bool ok = true;
        if (cmd == "set") {
            int t;
            cin >> t;
            ok = th.set(t);
        } else if (cmd == "up") ok = th.up();
        else if (cmd == "down") ok = th.down();
        else cout << th.get() << "\n";
        if (!ok) cout << "rejected\n";
    }
    return 0;
}
