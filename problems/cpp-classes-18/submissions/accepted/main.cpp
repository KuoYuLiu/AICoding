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

class BigNum {
    vector<int> d;

public:
    explicit BigNum(const string &s) {
        for (int i = s.size() - 1; i >= 0; i--) d.push_back(s[i] - '0');
        trim();
    }

    BigNum add(const BigNum &o) const {
        BigNum r("0");
        r.d.assign(max(d.size(), o.d.size()) + 1, 0);
        for (size_t i = 0; i + 1 < r.d.size(); i++) {
            int s = r.d[i] + (i < d.size() ? d[i] : 0) + (i < o.d.size() ? o.d[i] : 0);
            r.d[i] = s % 10;
            r.d[i + 1] += s / 10;
        }
        r.trim();
        return r;
    }

    BigNum multiply(const BigNum &o) const {
        BigNum r("0");
        r.d.assign(d.size() + o.d.size(), 0);
        for (size_t i = 0; i < d.size(); i++)
            for (size_t j = 0; j < o.d.size(); j++) r.d[i + j] += d[i] * o.d[j];
        for (size_t i = 0; i + 1 < r.d.size(); i++) {
            r.d[i + 1] += r.d[i] / 10;
            r.d[i] %= 10;
        }
        r.trim();
        return r;
    }

    string toString() const {
        string s;
        for (int i = d.size() - 1; i >= 0; i--) s += char('0' + d[i]);
        return s;
    }

private:
    void trim() {
        while (d.size() > 1 && d.back() == 0) d.pop_back();
    }
};

int main() {
    string a, b;
    cin >> a >> b;
    BigNum x(a), y(b);
    cout << x.add(y).toString() << "\n" << x.multiply(y).toString() << "\n";
    return 0;
}
