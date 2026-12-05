#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long long best = s;
    int pos = 1;
    for (int i = k; i < n; i++) {
        s += a[i] - a[i - k];
        if (s > best) {
            best = s;
            pos = i - k + 2;
        }
    }
    cout << best << " " << pos << "\n";
    return 0;
}
