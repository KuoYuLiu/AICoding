#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

long long maxOf(const vector<long long> &a, int n) {
    if (n == 1) return a[0];
    return max(a[n - 1], maxOf(a, n - 1));
}

long long sumOf(const vector<long long> &a, int n) {
    if (n == 0) return 0;
    return a[n - 1] + sumOf(a, n - 1);
}

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    cout << maxOf(a, n) << " " << sumOf(a, n) << "\n";
    return 0;
}
