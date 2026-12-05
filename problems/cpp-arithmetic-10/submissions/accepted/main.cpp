#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    if (b < 0) {
        a = -a;
        b = -b;
    }
    long long x = llabs(a), y = b;
    while (y != 0) {
        long long t = x % y;
        x = y;
        y = t;
    }
    a /= x;
    b /= x;
    if (b == 1) cout << a << "\n";
    else cout << a << "/" << b << "\n";
    return 0;
}
