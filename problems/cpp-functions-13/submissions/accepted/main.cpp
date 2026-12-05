#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

bool isSquare(long long x) {
    if (x < 0) return false;
    long long r = (long long)sqrt((double)x);
    while (r * r > x) r--;
    while ((r + 1) * (r + 1) <= x) r++;
    return r * r == x;
}

bool isFib(long long n) {
    return isSquare(5 * n * n + 4) || isSquare(5 * n * n - 4);
}

int main() {
    int n;
    long long x;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        cout << (isFib(x) ? "yes" : "no") << "\n";
    }
    return 0;
}
