#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <vector>
using namespace std;

int main() {
    long long n;
    cin >> n;
    bool any = false;
    for (long long x = 2; x <= n; x++) {
        long long s = 1;
        for (long long d = 2; d * d <= x; d++)
            if (x % d == 0) {
                s += d;
                if (d != x / d) s += x / d;
            }
        if (s != x) continue;
        vector<long long> fs;
        for (long long d = 1; d < x; d++)
            if (x % d == 0) fs.push_back(d);
        cout << x << ":";
        for (size_t i = 0; i < fs.size(); i++) cout << (i ? " + " : " ") << fs[i];
        cout << "\n";
        any = true;
    }
    if (!any) cout << "none\n";
    return 0;
}
