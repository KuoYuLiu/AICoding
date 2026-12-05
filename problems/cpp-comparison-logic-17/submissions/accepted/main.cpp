#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int h[7], total = 0;
    bool r1 = true, r2 = true, rest = false;
    for (int i = 0; i < 7; i++) {
        cin >> h[i];
        total += h[i];
        if (h[i] < 0 || h[i] > 12) r1 = false;
        if (i > 0 && h[i] + h[i - 1] > 20) r2 = false;
        if (h[i] == 0) rest = true;
    }
    string out;
    if (!r1) out += " 1";
    if (!r2) out += " 2";
    if (total > 48) out += " 3";
    if (!rest) out += " 4";
    cout << (out.empty() ? "ok" : out.substr(1)) << "\n";
    return 0;
}
