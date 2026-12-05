#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    long long n, a, lo = 1;
    cin >> n >> a;
    long long hi = n;
    bool first = true;
    while (true) {
        long long mid = (lo + hi) / 2;
        cout << (first ? "" : " ") << mid;
        first = false;
        if (mid == a) break;
        if (mid < a) lo = mid + 1;
        else hi = mid - 1;
    }
    cout << "\n";
    return 0;
}
