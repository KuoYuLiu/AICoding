#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

long long smallestFactor(long long n) {
    for (long long d = 2; d * d <= n; d++)
        if (n % d == 0) return d;
    return n;
}

string factorText(long long n) {
    string s;
    while (n > 1) {
        long long p = smallestFactor(n);
        int e = 0;
        while (n % p == 0) {
            n /= p;
            e++;
        }
        if (!s.empty()) s += " * ";
        s += to_string(p);
        if (e > 1) s += "^" + to_string(e);
    }
    return s;
}

int main() {
    long long n;
    cin >> n;
    cout << factorText(n) << "\n";
    return 0;
}
