#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

int parseInt(const string &s) {
    size_t pos = 0;
    int v = stoi(s, &pos);
    if (pos != s.size()) throw invalid_argument("bad number");
    return v;
}

long long gcdOf(long long a, long long b) {
    return b == 0 ? (a < 0 ? -a : a) : gcdOf(b, a % b);
}

pair<long long, long long> parseFraction(const string &s) {
    size_t k = s.find('/');
    if (k == string::npos) throw invalid_argument("bad fraction: " + s);
    long long a, b;
    try {
        a = parseInt(s.substr(0, k));
        b = parseInt(s.substr(k + 1));
    } catch (const invalid_argument &e) {
        throw invalid_argument("bad fraction: " + s);
    }
    if (b == 0) throw domain_error("zero denominator: " + s);
    return {a, b};
}

string show(long long a, long long b) {
    if (b == 0) throw domain_error("zero denominator");
    if (b < 0) {
        a = -a;
        b = -b;
    }
    long long g = gcdOf(a, b);
    if (g > 0) {
        a /= g;
        b /= g;
    }
    return b == 1 ? to_string(a) : to_string(a) + "/" + to_string(b);
}

int main() {
    int q;
    cin >> q;
    while (q--) {
        string x, op, y;
        cin >> x >> op >> y;
        try {
            auto p = parseFraction(x);
            auto r = parseFraction(y);
            long long a = p.first, b = p.second, c = r.first, d = r.second;
            if (op == "+") cout << show(a * d + c * b, b * d) << "\n";
            else if (op == "-") cout << show(a * d - c * b, b * d) << "\n";
            else if (op == "*") cout << show(a * c, b * d) << "\n";
            else cout << show(a * d, b * c) << "\n";
        } catch (const exception &e) {
            cout << e.what() << "\n";
        }
    }
    return 0;
}
