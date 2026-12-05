#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string t, p, out;
    cin >> t >> p;
    for (size_t i = 0; i + p.size() <= t.size(); i++) {
        bool ok = true;
        for (size_t j = 0; j < p.size(); j++)
            if (t[i + j] != p[j]) {
                ok = false;
                break;
            }
        if (ok) out += (out.empty() ? "" : " ") + to_string(i + 1);
    }
    cout << (out.empty() ? "none" : out) << "\n";
    return 0;
}
