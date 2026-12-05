#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int count(const vector<int> &a, int i, int left) {
    if (left == 0) return 1;
    if (i == (int)a.size() || left < 0) return 0;
    return count(a, i + 1, left - a[i]) + count(a, i + 1, left);
}

int main() {
    int n, t;
    cin >> n >> t;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    cout << count(a, 0, t) << "\n";
    return 0;
}
