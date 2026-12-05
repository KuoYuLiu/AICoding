#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int bs(const vector<int> &a, int lo, int hi, int x) {
    if (lo > hi) return -1;
    int mid = (lo + hi) / 2;
    if (a[mid] == x) return mid + 1;
    if (a[mid] < x) return bs(a, mid + 1, hi, x);
    return bs(a, lo, mid - 1, x);
}

int main() {
    int n, q, x;
    cin >> n;
    vector<int> a(n);
    for (int &v : a) cin >> v;
    cin >> q;
    for (int i = 0; i < q; i++) {
        cin >> x;
        cout << bs(a, 0, n - 1, x) << (i + 1 < q ? " " : "\n");
    }
    return 0;
}
