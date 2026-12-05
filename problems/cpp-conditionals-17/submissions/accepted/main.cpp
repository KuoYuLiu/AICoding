#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    long long brk[] = {560000, 1260000, 2520000, 4720000};
    double rate[] = {0.05, 0.12, 0.20, 0.30, 0.40};
    int q;
    cin >> q;
    while (q--) {
        long long income;
        cin >> income;
        long long net = max(0LL, income - 92000 - 124000);
        double tax = 0;
        long long prev = 0;
        for (int i = 0; i < 5; i++) {
            long long top = i < 4 ? brk[i] : net;
            if (net > prev) tax += (min(net, top) - prev) * rate[i];
            prev = top;
            if (net <= top) break;
        }
        cout << net << " " << (long long)floor(tax + 0.5) << "\n";
    }
    return 0;
}
