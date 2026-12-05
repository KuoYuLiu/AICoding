#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

long long mergeSort(vector<long long> &a, int lo, int hi) {
    if (hi - lo <= 1) return 0;
    int mid = (lo + hi) / 2;
    long long inv = mergeSort(a, lo, mid) + mergeSort(a, mid, hi);
    vector<long long> t;
    int i = lo, j = mid;
    while (i < mid || j < hi) {
        if (j >= hi || (i < mid && a[i] <= a[j])) t.push_back(a[i++]);
        else {
            inv += mid - i;
            t.push_back(a[j++]);
        }
    }
    for (int k = lo; k < hi; k++) a[k] = t[k - lo];
    return inv;
}

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long inv = mergeSort(a, 0, n);
    for (int i = 0; i < n; i++) cout << a[i] << (i + 1 < n ? " " : "\n");
    cout << inv << "\n";
    return 0;
}
