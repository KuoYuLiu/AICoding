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

class Stats {
    vector<long long> data;

public:
    void add(long long x) {
        data.push_back(x);
    }

    size_t count() const {
        return data.size();
    }

    double mean() const {
        long long s = 0;
        for (long long x : data) s += x;
        return (double)s / data.size();
    }

    long long max() const {
        return *max_element(data.begin(), data.end());
    }

    long long min() const {
        return *min_element(data.begin(), data.end());
    }
};

int main() {
    Stats st;
    int q;
    cin >> q;
    while (q--) {
        string cmd;
        cin >> cmd;
        if (cmd == "add") {
            long long x;
            cin >> x;
            st.add(x);
        } else if (st.count() == 0) {
            cout << "no data\n";
        } else {
            cout << st.count() << " " << fixed << setprecision(2) << st.mean() << " " << st.max() << " " << st.min() << "\n";
        }
    }
    return 0;
}
