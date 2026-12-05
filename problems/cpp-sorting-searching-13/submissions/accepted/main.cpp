#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int firstAtLeast(const vector<int> &a, long long x) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] >= x) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    int q, x;
    cin >> q;
    while (q--) {
        cin >> x;
        int l = firstAtLeast(a, x), r = firstAtLeast(a, (long long)x + 1);
        cout << l + 1 << " " << r - l << "\n";
    }
    return 0;
}
