#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

long long pieces(const vector<long long> &a, long long len) {
    long long c = 0;
    for (long long x : a) c += x / len;
    return c;
}

int main() {
    int n;
    long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long lo = 0, hi = 1000000000;
    while (lo < hi) {
        long long mid = (lo + hi + 1) / 2;
        if (pieces(a, mid) >= k) lo = mid;
        else hi = mid - 1;
    }
    cout << lo << "\n";
    return 0;
}
