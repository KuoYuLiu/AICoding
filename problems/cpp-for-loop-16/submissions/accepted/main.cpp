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
    vector<double> v(n);
    for (auto &x : v) cin >> x;
    int best = 1;
    cout << fixed << setprecision(1);
    for (int i = 1; i < n; i++) {
        double g = (v[i] - v[i - 1]) / v[i - 1] * 100;
        cout << (i > 1 ? " " : "") << g;
        if (g > (v[best] - v[best - 1]) / v[best - 1] * 100) best = i;
    }
    cout << "\n" << best + 1 << "\n";
    return 0;
}
