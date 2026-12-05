#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        string s;
        cin >> s;
        size_t i = 0;
        bool neg = false, ok = true;
        long long v = 0;
        if (s[0] == '+' || s[0] == '-') {
            neg = s[0] == '-';
            i = 1;
        }
        if (i == s.size()) ok = false;
        for (; i < s.size() && ok; i++) {
            if (!isdigit((unsigned char)s[i])) ok = false;
            else {
                v = v * 10 + (s[i] - '0');
                if (v > 2147483648LL) ok = false;
            }
        }
        if (neg) v = -v;
        if (ok && v > 2147483647LL) ok = false;
        if (ok) cout << "ok " << v << "\n";
        else cout << "invalid\n";
    }
    return 0;
}
