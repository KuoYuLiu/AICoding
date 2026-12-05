#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long best = 0, low;
    int lowDay = 1, buy = 0, sell = 0;
    cin >> low;
    for (int i = 2; i <= n; i++) {
        long long p;
        cin >> p;
        if (p - low > best) {
            best = p - low;
            buy = lowDay;
            sell = i;
        }
        if (p < low) {
            low = p;
            lowDay = i;
        }
    }
    if (best == 0) cout << "0\n";
    else cout << best << " " << buy << " " << sell << "\n";
    return 0;
}
