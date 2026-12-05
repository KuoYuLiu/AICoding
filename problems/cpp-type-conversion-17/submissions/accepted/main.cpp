#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        string s;
        cin >> s;
        long long v = 0;
        int parts = 0;
        bool ok = true;
        size_t start = 0;
        while (ok) {
            size_t dot = s.find('.', start);
            string part = s.substr(start, dot == string::npos ? string::npos : dot - start);
            if (part.empty() || part.size() > 3) ok = false;
            for (char c : part)
                if (!isdigit(c)) ok = false;
            if (ok && stoi(part) > 255) ok = false;
            if (ok) v = v * 256 + stoi(part);
            parts++;
            if (dot == string::npos) break;
            start = dot + 1;
        }
        if (ok && parts == 4) cout << v << "\n";
        else cout << "invalid\n";
    }
    return 0;
}
