#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<pair<long long, long long>> v(n);
    for (auto &p : v) cin >> p.first >> p.second;
    sort(v.begin(), v.end());
    long long total = 0, l = v[0].first, r = v[0].second;
    for (int i = 1; i <= n; i++) {
        if (i < n && v[i].first <= r) {
            r = max(r, v[i].second);
            continue;
        }
        cout << l << " " << r << "\n";
        total += r - l;
        if (i < n) {
            l = v[i].first;
            r = v[i].second;
        }
    }
    cout << total << "\n";
    return 0;
}
