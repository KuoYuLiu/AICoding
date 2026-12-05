#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int n;
    long long x, low, best;
    cin >> n >> low;
    if (n == 1) {
        cout << 0 << "\n";
        return 0;
    }
    best = -4000000001LL;
    for (int i = 1; i < n; i++) {
        cin >> x;
        best = max(best, x - low);
        low = min(low, x);
    }
    cout << best << "\n";
    return 0;
}
