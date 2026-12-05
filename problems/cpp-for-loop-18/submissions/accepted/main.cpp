#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <vector>
#include <sstream>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> p(n);
    for (auto &x : p) cin >> x;
    vector<double> ma(n, -1);
    long long s = 0;
    ostringstream out;
    out << fixed << setprecision(2);
    for (int i = 0; i < n; i++) {
        s += p[i];
        if (i >= k) s -= p[i - k];
        if (i >= k - 1) ma[i] = (double)s / k;
        out << (i ? " " : "");
        if (ma[i] < 0) out << "-";
        else out << ma[i];
    }
    int cross = 0;
    for (int i = 1; i < n; i++)
        if (ma[i - 1] >= 0 && p[i - 1] < ma[i - 1] && p[i] > ma[i]) cross++;
    cout << out.str() << "\n" << cross << "\n";
    return 0;
}
