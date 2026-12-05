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

class ParkingLot {
    size_t cap;
    map<string, long long> inside;
    long long revenue = 0;

public:
    explicit ParkingLot(size_t c) : cap(c) {}

    string enter(const string &plate, long long t) {
        if (inside.count(plate)) return "duplicate";
        if (inside.size() >= cap) return "full";
        inside[plate] = t;
        return "ok";
    }

    string leave(const string &plate, long long t) {
        if (!inside.count(plate)) return "not found";
        long long minutes = t - inside[plate];
        long long hours = max(1LL, (minutes + 59) / 60);
        inside.erase(plate);
        revenue += hours * 30;
        return "fee " + to_string(hours * 30);
    }

    long long getRevenue() const {
        return revenue;
    }

    size_t parked() const {
        return inside.size();
    }
};

int main() {
    int cap, q;
    cin >> cap >> q;
    ParkingLot lot(cap);
    while (q--) {
        string cmd, plate;
        long long t;
        cin >> cmd >> plate >> t;
        cout << (cmd == "in" ? lot.enter(plate, t) : lot.leave(plate, t)) << "\n";
    }
    cout << "revenue " << lot.getRevenue() << "\nparked " << lot.parked() << "\n";
    return 0;
}
