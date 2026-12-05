#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        long long m;
        cin >> m;
        long long fee = m / 1440 * 300, rest = m % 1440;
        if (m < 1440) {
            if (rest > 30) fee = min(300LL, (rest + 59) / 60 * 40);
        } else if (rest > 0) {
            fee += min(300LL, (rest + 59) / 60 * 40);
        }
        cout << fee << "\n";
    }
    return 0;
}
