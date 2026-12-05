#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    long long t;
    cin >> n >> t;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    sort(a.begin(), a.end());
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        long long s = a[lo] + a[hi];
        if (s == t) {
            cout << a[lo] << " " << a[hi] << "\n";
            return 0;
        }
        if (s < t) lo++;
        else hi--;
    }
    cout << "none\n";
    return 0;
}
