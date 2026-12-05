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

bool isLeap(int y) {
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int dayOfYear(const string &s) {
    bool ok = s.size() == 10 && s[4] == '-' && s[7] == '-';
    for (int i : {0, 1, 2, 3, 5, 6, 8, 9})
        if (ok && !isdigit(s[i])) ok = false;
    if (!ok) throw invalid_argument("bad format: " + s);
    int y = stoi(s.substr(0, 4)), m = stoi(s.substr(5, 2)), d = stoi(s.substr(8, 2));
    if (m < 1 || m > 12) throw out_of_range("bad month: " + s);
    int days[] = {31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if (d < 1 || d > days[m - 1]) throw out_of_range("bad day: " + s);
    int total = d;
    for (int i = 0; i < m - 1; i++) total += days[i];
    return total;
}

int main() {
    int q;
    cin >> q;
    while (q--) {
        string s;
        cin >> s;
        try {
            cout << dayOfYear(s) << "\n";
        } catch (const exception &e) {
            cout << e.what() << "\n";
        }
    }
    return 0;
}
