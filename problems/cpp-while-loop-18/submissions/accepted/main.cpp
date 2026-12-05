#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        long long x;
        cin >> x;
        int total = 0, distinct = 0;
        long long d = 2;
        while (d * d <= x) {
            if (x % d == 0) {
                distinct++;
                while (x % d == 0) {
                    x /= d;
                    total++;
                }
            }
            d++;
        }
        if (x > 1) {
            total++;
            distinct++;
        }
        cout << total << " " << distinct << "\n";
    }
    return 0;
}
