#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

long long gcd(long long a, long long b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}

int main() {
    int n;
    long long g = 0, x;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        g = gcd(g, x);
    }
    cout << g << "\n";
    return 0;
}
