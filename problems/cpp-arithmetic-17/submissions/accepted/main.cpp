#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long n;
    cin >> n;
    bool first = true;
    for (long long p = 2; p * p <= n; p++) {
        if (n % p != 0) continue;
        int e = 0;
        while (n % p == 0) {
            n /= p;
            e++;
        }
        cout << (first ? "" : " * ") << p;
        if (e > 1) cout << "^" << e;
        first = false;
    }
    if (n > 1) cout << (first ? "" : " * ") << n;
    cout << "\n";
    return 0;
}
